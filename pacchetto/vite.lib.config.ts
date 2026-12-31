import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build della libreria: un file JavaScript e un file CSS con gli stili dei componenti.
// React non entra nel pacchetto: lo porta l'applicazione che installa il design system.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'components' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
  },
});
