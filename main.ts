// main.ts — hands the game in: copies game/ and screenshots/ from this
// repository into /output (MAKEFUN_OUTPUT_DIR outside the grader) and writes
// dossier.json with the vendored make.fun library. Runs twice in the grader,
// so every byte it writes is a pure function of the repository files.

import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

// Copy in sorted order so the two grader runs see identical trees.
for (const part of ['game', 'screenshots']) {
  const from = join(repoDir, part);
  const names = readdirSync(from, { recursive: true }).sort();
  mkdirSync(join(outDir, part), { recursive: true });
  for (const name of names) {
    cpSync(join(from, name), join(outDir, part, name), { recursive: true });
  }
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`dossier.json written: ${dossier.length} bytes`);
