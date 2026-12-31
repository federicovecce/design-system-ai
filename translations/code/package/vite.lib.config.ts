import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Library build: one JavaScript file and one CSS file with the styles of the components.
// React does not go into the package: it is brought by the application that installs the design system.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'components' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
  },
});
