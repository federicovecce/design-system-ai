import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The root is example-app/: the example application imports the components from src/.
// Two pages: index.html (chapter 8) and enterprise.html (the chapter 15 screen).
export default defineConfig({
  root: 'example-app',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  // In development Vite looks for dependencies starting from root; input below is relative to the project folder
  optimizeDeps: { entries: ['index.html', 'enterprise.html'] },
  build: {
    outDir: '../dist-app',
    emptyOutDir: true,
    rollupOptions: {
      input: { index: 'example-app/index.html', enterprise: 'example-app/enterprise.html' },
    },
  },
});
