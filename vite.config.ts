import react from '@vitejs/plugin-react'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

// Tắt transition height của Bootstrap collapse để sidebar/menu không bị giật
const disableBootstrapCollapseHeightTransition: Plugin = {
  name: 'disable-bootstrap-collapse-height-transition',
  enforce: 'pre',
  transform(code, id) {
    const normalizedId = id.replaceAll('\\', '/').split('?')[0]

    if (!normalizedId.endsWith('/node_modules/bootstrap/dist/css/bootstrap.min.css')) {
      return null
    }

    const updatedCode = code.replace(
      /(\.collapsing(?:\.collapse-horizontal)?\{[^}]*?)transition:(?:height|width)\s+\.35s ease/g,
      '$1transition:none',
    )

    return updatedCode === code ? null : updatedCode
  },
}

interface UploadKind {
  folder: string
  maxSize: number
  types: Record<string, string>
}

const UPLOAD_KINDS: Record<'image' | 'video', UploadKind> = {
  image: {
    folder: 'images',
    maxSize: 2 * 1024 * 1024,
    types: { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' },
  },
  video: {
    folder: 'videos',
    maxSize: 20 * 1024 * 1024,
    types: { 'video/mp4': '.mp4' },
  },
}

const MAX_JSON_SIZE = 200 * 1024

// Chỉ dùng khi chạy npm run dev: nhận tệp tải lên và ghi cấu hình mặc định
function devTools(): Plugin {
  return {
    name: 'dev-tools',
    configureServer(server) {
      server.middlewares.use('/api/upload', (req, res) => {
        const send = (status: number, body: object) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(body))
        }

        if (req.method !== 'POST') return send(405, { error: 'Method not allowed' })

        const kind =
          new URL(req.url ?? '/', 'http://localhost').searchParams.get('kind') ?? 'image'
        if (kind !== 'image' && kind !== 'video') {
          return send(400, { error: 'Loại tệp không hợp lệ' })
        }

        const config = UPLOAD_KINDS[kind]
        const extension = config.types[String(req.headers['content-type'] ?? '')]
        if (!extension) return send(400, { error: 'Định dạng tệp không được hỗ trợ' })

        const chunks: Buffer[] = []
        let size = 0
        req.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size <= config.maxSize) chunks.push(chunk)
        })
        req.on('end', () => {
          if (size > config.maxSize) return send(413, { error: 'Tệp quá lớn' })

          const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extension}`
          const directory = resolve(server.config.publicDir, config.folder)
          mkdirSync(directory, { recursive: true })
          writeFileSync(resolve(directory, fileName), Buffer.concat(chunks))
          send(200, { path: `/${config.folder}/${fileName}` })
        })
      })

      server.middlewares.use('/api/home-defaults', (req, res) => {
        const send = (status: number, body: object) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(body))
        }

        if (req.method !== 'POST') return send(405, { error: 'Method not allowed' })
        if (req.headers['content-type'] !== 'application/json') {
          return send(400, { error: 'Chỉ nhận application/json' })
        }

        const chunks: Buffer[] = []
        let size = 0
        req.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size <= MAX_JSON_SIZE) chunks.push(chunk)
        })
        req.on('end', () => {
          if (size > MAX_JSON_SIZE) return send(413, { error: 'Dữ liệu quá lớn' })

          let media: { banners?: unknown; videoSrc?: unknown }
          try {
            media = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          } catch {
            return send(400, { error: 'JSON không hợp lệ' })
          }
          if (typeof media !== 'object' || media === null) {
            return send(400, { error: 'Dữ liệu không hợp lệ' })
          }
          if (!Array.isArray(media.banners) || typeof media.videoSrc !== 'string') {
            return send(400, { error: 'Thiếu banners hoặc videoSrc' })
          }

          const source = [
            'import type { HomeMedia } from "../types";',
            '',
            '// File này được ghi tự động khi admin bấm "Đặt làm mặc định" (chỉ chạy được bằng npm run dev).',
            '// Nhớ commit file này cùng thư mục public/images và public/videos.',
            `export const HOME_MEDIA_VERSION = ${Date.now()};`,
            '',
            `export const homeMediaDefaults: HomeMedia = ${JSON.stringify(media, null, 2)};`,
            '',
          ].join('\n')

          const file = resolve(server.config.root, 'src/data/homeMediaDefaults.ts')
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(file, source)
          send(200, { ok: true })
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [disableBootstrapCollapseHeightTransition, react(), devTools()],
  server: {
    proxy: {
      '/mockapi': {
        target: 'https://6b052ff5db01cf4636082dad.mockapi.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/mockapi/, ''),
      },
    },
  },
})
