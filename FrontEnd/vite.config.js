import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // Librerías grandes en chunks propios: la tienda no carga el panel,
        // y el navegador puede cachear cada una por separado.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'firebase', test: /node_modules[\\/](firebase|@firebase|@grpc|protobufjs|@protobufjs)[\\/]/, includeDependenciesRecursively: true },
            { name: 'swiper', test: /node_modules[\\/]swiper[\\/]/ },
            { name: 'jspdf', test: /node_modules[\\/]jspdf[\\/]/ },
          ],
        },
      },
    },
  },
})
