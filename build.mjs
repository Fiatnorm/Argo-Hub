/**
 * Zero-dependency bundler producing a single-file `dist/_worker.js`
 * for direct copy-paste into Cloudflare Workers Dashboard or Pages Upload deployment.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const MODULES = [
  'src/assets.js',
  'src/config.js',
  'src/ip-parser.js',
  'src/allocator.js',
  'src/protocols.js',
  'src/subconverter.js',
  'src/qrcode.js',
  'src/ui.js',
  'src/index.js',
];

async function bundle() {
  const parts = [
    '// Auto-generated single-file Cloudflare Worker bundle.',
    '// Source modules live under ./src/ (run `node build.mjs` to rebuild).',
    '',
  ];

  for (const rel of MODULES) {
    const abs = resolve(__dirname, rel);
    let code = await readFile(abs, 'utf8');
    // Remove local relative imports
    code = code.replace(/^import\s+[\s\S]*?from\s+['"]\.\/[^'"]+['"];\s*$/gm, '');
    // Strip named `export` keywords (keeps `export default` from src/index.js)
    code = code.replace(/^export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, '');
    parts.push(`// ==================== ${rel} ====================`);
    parts.push(code.trim());
    parts.push('');
  }

  await mkdir(resolve(__dirname, 'dist'), { recursive: true });
  const outPath = resolve(__dirname, 'dist/_worker.js');
  const output = parts.join('\n');
  await writeFile(outPath, output, 'utf8');
  console.log(`Built ${outPath} (${Buffer.byteLength(output, 'utf8')} bytes)`);
}

bundle().catch((err) => {
  console.error(err);
  process.exit(1);
});
