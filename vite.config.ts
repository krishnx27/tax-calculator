import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Converts the inlined single-file script into a classic IIFE <script> at the end
 * of <body> so double-clicking the HTML over file:// works in every browser without
 * ES-module CORS restrictions.
 */
function fileProtocolClassicScript(): Plugin {
  return {
    name: 'file-protocol-classic-script',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const htmlAsset = bundle['index.html'];
        if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') {
          return;
        }

        const openTagRegex = /<script\s+type="module"\s+crossorigin\s*>/;
        const openMatch = openTagRegex.exec(htmlAsset.source);
        if (!openMatch) {
          return;
        }

        const startIdx = openMatch.index;
        const codeStart = startIdx + openMatch[0].length;
        const closeTag = '</script>';
        const endIdx = htmlAsset.source.indexOf(closeTag, codeStart);
        if (endIdx === -1) {
          return;
        }

        const scriptCode = htmlAsset.source.slice(codeStart, endIdx);
        const before = htmlAsset.source.slice(0, startIdx);
        const after = htmlAsset.source.slice(endIdx + closeTag.length);
        const strippedHtml = before + after;

        htmlAsset.source = strippedHtml.replace(
          '</body>',
          `  <script>${scriptCode}</script>\n  </body>`,
        );
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), viteSingleFile(), fileProtocolClassicScript()],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        format: 'iife',
      },
    },
  },
});
