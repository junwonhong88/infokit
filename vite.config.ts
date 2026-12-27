import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      sourcemap: false,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {name: 'vendor-react', test: /node_modules[\\/](react|react-dom)[\\/]/},
              {name: 'vendor-icons', test: /node_modules[\\/]lucide-react[\\/]/},
              {name: 'vendor-excel', test: /node_modules[\\/](read-excel-file|write-excel-file)[\\/]/},
              {name: 'vendor-pdf', test: /node_modules[\\/](pdf-lib|pdfjs-dist|@pdf-lib)[\\/]/},
              {
                name: 'data-global-enrichment',
                test: /src[\\/]config[\\/]commonToolsEnrichment/,
              },
              {
                name: 'data-global-i18n',
                test: /src[\\/]config[\\/](globalTranslations|globalTranslationsExtra|sharedToolsI18n|stage4ToolsI18n|productivityI18n)/,
              },
              {
                name: 'data-global-catalog',
                test: /src[\\/]config[\\/](globalToolsCatalog|globalToolsPhase2|commonToolsCatalog|globalCountries)/,
              },
              {
                name: 'data-kr-meta',
                test: /src[\\/]config[\\/](calculatorMeta|guideContent|faqContent|solutionHubs|meta[A-Z])/,
              },
              {
                name: 'data-suite-docs',
                test: /src[\\/](config[\\/](docsSuiteMeta|excelSuiteMeta|fileStudioMeta|photoStudioMeta|studiosConfig|suiteEnrichment|platformRegistry)|utils[\\/](docsStudioEngine|excelTemplatesData))/,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
