import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    build: {
      rolldownOptions: {
        output: {
          // Vendor chunks: mantiene cada chunk por debajo del aviso de 500 kB
          // sin lazy loading ni cambios de UX (repo-health-fixes S7).
          codeSplitting: {
            groups: [
              {
                name: 'react',
                test: /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//,
              },
              {
                name: 'vendor',
                test: /node_modules\/(js-yaml|lucide-react)\//,
              },
            ],
          },
        },
      },
    },
});
