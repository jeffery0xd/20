import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // 代码分割优化
    rollupOptions: {
      output: {
        manualChunks: {
          // 将 React 相关库分离成单独的 chunk
          'react-vendor': ['react', 'react-dom'],
          // 将 UI 库分离
          'ui-vendor': ['@mui/material', '@emotion/react', '@emotion/styled'],
          // 将图表库分离
          'chart-vendor': ['recharts'],
          // 将 Supabase 分离
          'supabase-vendor': ['@supabase/supabase-js'],
          // 将其他工具库分离
          'utils-vendor': ['framer-motion', 'file-saver', 'jszip', 'xlsx']
        }
      }
    },
    // 设置合理的 chunk 大小警告阈值
    chunkSizeWarningLimit: 800,
    // 启用压缩
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 生产环境移除 console
        drop_debugger: true
      }
    }
  },
  // 开发服务器优化
  server: {
    hmr: {
      overlay: false
    }
  },
  // 预构建优化
  optimizeDeps: {
    include: [
      'react', 
      'react-dom', 
      '@mui/material',
      '@emotion/react',
      '@emotion/styled',
      'recharts',
      '@supabase/supabase-js',
      'framer-motion'
    ]
  }
})
