import { readFileSync } from 'node:fs';
import { defineConfig } from 'tsup';

// only the version goes into the bundle, not the whole package.json
const { version } = JSON.parse(readFileSync('./package.json', 'utf8')) as { version: string };

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm', 'iife'],
  globalName: 'NetLicensing',
  dts: true,
  external: ['process', 'global', 'buffer'],
  minify: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  target: 'esnext',
  platform: 'browser',
  define: {
    __NLIC_VERSION__: JSON.stringify(version),
  },
  esbuildOptions(options) {
    options.legalComments = 'none';
  },
});
