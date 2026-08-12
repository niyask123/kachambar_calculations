import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: [
      '@heroui/react',
      '@react-aria/ssr',
      '@react-aria/utils',
      '@react-aria/i18n',
      'react-aria',
      'react-aria-components',
      '@internationalized/date',
    ],
  },
})
