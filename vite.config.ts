import { reactRouter } from '@react-router/dev/vite';
import { viteYak } from '@yak/react/vite';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

const isTest = Boolean(process.env.VITEST);

export default defineConfig({
  plugins: [
    !isTest && viteYak(),
    !isTest && reactRouter(),
    tsconfigPaths(),
  ],
  server: {
    port: 3000,
  },
});
