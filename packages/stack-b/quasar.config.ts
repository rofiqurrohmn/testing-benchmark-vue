import { defineConfig } from '@quasar/app-vite/wrappers';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    boot: ['pinia'],

    css: ['app.scss'],

    extras: ['material-icons'],

    build: {
      target: { browser: ['esnext'] },
      vueRouterMode: 'history',
      sourcemap: true,
      vitePlugins: [],
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    framework: {
      plugins: ['Notify', 'Dialog', 'Loading'],
    },

    devServer: {
      open: false,
    },
  };
});
