import { defineConfig } from 'astro/config';

// ARTIFACT=1 builds a single self-contained preview page (all languages, hash routing).
const artifact = process.env.ARTIFACT === '1';

export default defineConfig({
  site: 'https://www.ambitiongroupsport.com',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: artifact ? 'always' : 'auto' },
  vite: {
    define: { 'import.meta.env.PUBLIC_ARTIFACT': JSON.stringify(artifact ? '1' : '') },
    build: { assetsInlineLimit: 0, rollupOptions: { output: artifact ? { inlineDynamicImports: true } : {} } },
  },
});
