import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

// La radice è example-app/: l'applicazione di esempio importa i componenti da src/.
// Due pagine: index.html (capitolo 8) e enterprise.html (schermata del capitolo 15).
export default defineConfig({
  root: 'example-app',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  build: {
    outDir: '../dist-app',
    emptyOutDir: true,
    rollupOptions: {
      // Percorsi assoluti: in sviluppo Vite li cercherebbe a partire da root e segnalerebbe un errore
      input: {
        index: fileURLToPath(new URL('./example-app/index.html', import.meta.url)),
        enterprise: fileURLToPath(new URL('./example-app/enterprise.html', import.meta.url)),
      },
    },
  },
});
