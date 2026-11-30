import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [disableBootstrapCollapseHeightTransition, react()],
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
