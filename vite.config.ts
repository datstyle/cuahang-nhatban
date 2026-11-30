import react from '@vitejs/plugin-react'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

// Giữ từ nhánh backup-truong: tắt transition height của Bootstrap collapse
// để sidebar/menu không bị giật khi mở/đóng.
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

// Chỉ dùng khi chạy npm run dev: nhận tệp và lưu vào thư mục public
function devUpload(): Plugin {
  return {
    name: 'dev-upload',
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
    },
  }
}

export default defineConfig({
  plugins: [disableBootstrapCollapseHeightTransition, react(), devUpload()],
})