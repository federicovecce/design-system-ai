import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// La radice è example-app/: l'applicazione di esempio importa i componenti da src/.
// Due pagine: index.html (capitolo 8) e enterprise.html (schermata del capitolo 12).
export default defineConfig({
  root: 'example-app',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  build: {
    outDir: '../dist-app',
    emptyOutDir: true,
    rollupOptions: {
      input: { index: 'example-app/index.html', enterprise: 'example-app/enterprise.html' },
    },
  },
});
