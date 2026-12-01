// Starfall Dash — the hand-in program (Node 22, standard library only).
// It gathers this repository's game/ and screenshots/ into the output
// folder and writes /output/dossier.json with the vendored make.fun
// library, so the judge can read the game. Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader mounts /output under a read-only parent, so the folder
// itself must stay put: wiping it would fail with EPERM and the run
// would exit 1. Only what sits inside it is cleared, then rebuilt, so
// a leftover file from an earlier run can never slip into this entry.
// The output is the same on every run: no clocks, no randomness, and
// the dossier is rebuilt from scratch each time by buildDossier.
mkdirSync(dest, { recursive: true });
for (const name of readdirSync(dest)) {
  rmSync(join(dest, name), { recursive: true, force: true });
}
cpSync(join(root, 'game'), join(dest, 'game'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(dest, 'screenshots'), { recursive: true });
}

// The caps the gate scores against: source text at most 160 KiB, at most
// 4 screenshots of at most 256 KiB each, game/ at most 993 files and 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(dest, 'dossier.json'), buildDossier(dest, caps));
  console.log(`wrote ${join(dest, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(err.message);
  process.exitCode = 1;
}
