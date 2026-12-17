// Twin Lanterns — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (index.html plus ES modules,
// no build step, no network). This program copies game/ and screenshots/ into
// the output directory — /output in the grader, or $MAKEFUN_OUTPUT_DIR when
// run locally — and writes dossier.json there with the vendored make.fun
// library, which is the summary the judge reads.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Fail early with a readable message when a required piece is missing. */
function requirePath(path: string, what: string): void {
  if (!existsSync(path)) {
    console.error(`main.ts: ${what} is missing at ${path}`);
    process.exit(1);
  }
}

requirePath(join(repoRoot, 'game', 'index.html'), 'the game page (game/index.html)');
requirePath(join(repoRoot, 'screenshots'), 'the screenshots directory');

// The gate allows 3-4 screenshots of at most 256 KiB each; check before
// copying so a local run reports the problem instead of the grader.
const screenshots = readdirSync(join(repoRoot, 'screenshots'))
  .filter((name) => !name.startsWith('.'))
  .sort();
if (screenshots.length < 3 || screenshots.length > 4) {
  console.error(`main.ts: screenshots/ holds ${screenshots.length} images, the gate wants 3 or 4`);
  process.exit(1);
}
for (const name of screenshots) {
  const bytes = statSync(join(repoRoot, 'screenshots', name)).size;
  if (bytes > 262144) {
    console.error(`main.ts: screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    process.exit(1);
  }
}

// Copy the deliverables. The output directory is created fresh by the grader;
// locally it may already exist, and copying over it is harmless.
mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

// The scorer's caps: a 160 KiB dossier text budget, at most 4 screenshots of
// 256 KiB, and game/ held to 993 entries / 48 MiB / 1000-byte paths so the
// whole of /output stays under its own 1000-entry, 64 MiB ceiling.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(
    `main.ts: handed in game/ and ${screenshots.length} screenshots `
    + `(${screenshots.join(', ')}); dossier.json is ${Buffer.byteLength(dossier)} bytes`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
