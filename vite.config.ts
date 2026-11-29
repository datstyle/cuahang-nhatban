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

const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
}
const MAX_IMAGE_SIZE = 2 * 1024 * 1024

// Chỉ dùng khi chạy npm run dev: nhận ảnh và lưu vào public/images
function devImageUpload(): Plugin {
  return {
    name: 'dev-image-upload',
    configureServer(server) {
      server.middlewares.use('/api/upload', (req, res) => {
        const send = (status: number, body: object) => {
          res.statusCode = status
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(body))
        }

        if (req.method !== 'POST') return send(405, { error: 'Method not allowed' })

        const extension = IMAGE_EXTENSIONS[String(req.headers['content-type'] ?? '')]
        if (!extension) return send(400, { error: 'Chỉ nhận JPG, PNG hoặc WEBP' })

        const chunks: Buffer[] = []
        let size = 0
        req.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size <= MAX_IMAGE_SIZE) chunks.push(chunk)
        })
        req.on('end', () => {
          if (size > MAX_IMAGE_SIZE) return send(413, { error: 'Ảnh quá lớn' })

          const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${extension}`
          const directory = resolve(server.config.publicDir, 'images')
          mkdirSync(directory, { recursive: true })
          writeFileSync(resolve(directory, fileName), Buffer.concat(chunks))
          send(200, { path: `/images/${fileName}` })
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [disableBootstrapCollapseHeightTransition, react(), devImageUpload()],
})
