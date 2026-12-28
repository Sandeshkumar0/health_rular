import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxy = {
  '/api/session': 'http://127.0.0.1:3001',
  '/api/admin-ai': 'http://127.0.0.1:3001',
  '/api/patient-symptom-icu': 'http://127.0.0.1:3001',
  '/api/health': 'http://127.0.0.1:3001',
};

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy },
  preview: { proxy },
});
