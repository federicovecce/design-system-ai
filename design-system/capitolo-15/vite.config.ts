import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// La radice è example-app/: l'applicazione di esempio importa i componenti da src/.
// Due pagine: index.html (capitolo 8) e enterprise.html (schermata del capitolo 15).
export default defineConfig({
  root: 'example-app',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  // In sviluppo Vite cerca le dipendenze a partire da root; input qui sotto è relativo alla cartella del progetto
  optimizeDeps: { entries: ['index.html', 'enterprise.html'] },
  build: {
    outDir: '../dist-app',
    emptyOutDir: true,
    rollupOptions: {
      input: { index: 'example-app/index.html', enterprise: 'example-app/enterprise.html' },
    },
  },
});
