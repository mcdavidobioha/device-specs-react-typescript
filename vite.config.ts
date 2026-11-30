import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { handleApi } from './server/engine/http.ts';

export default defineConfig({
  build: { outDir: 'dist/client', emptyOutDir: true },
  plugins: [
    react(),
    {
      name: 'phonebase-api',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          const path = request.url?.split('?')[0];
          if (path === '/api' || path === '/api/' || path === '/health') {
            void handleApi(request, response);
          } else {
            next();
          }
        });
      },
    },
  ],
});
