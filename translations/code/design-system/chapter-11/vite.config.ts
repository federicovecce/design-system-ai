import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The root is example-app/: the example application imports the components from src/.
export default defineConfig({
  root: 'example-app',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  build: { outDir: '../dist-app', emptyOutDir: true },
});
