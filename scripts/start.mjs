#!/usr/bin/env node
// Starts Expo for development. `npm start -- --seed 7` draws every match of Hexa Lines, Hexa Merge and
// Hexa Sort from that seed, so a match can be played again (MRG-08); without `--seed` each match gets a
// random one. Every other argument goes to `expo start` as it is.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const MAX_SEED = 2 ** 32 - 1;

const args = process.argv.slice(2);
const env = { ...process.env };
const isSeed = (arg) => arg === '--seed' || arg.startsWith('--seed=');
// Without the `--` (`npm start --seed 7`) npm keeps `--seed` for itself and hands it over as npm_config_seed:
// the number for `--seed=7`, or "true" with the number left as the first argument. Put it back.
const kept = process.env.npm_config_seed;
if (kept !== undefined && !args.some(isSeed)) {
  args.unshift(kept === 'true' ? '--seed' : `--seed=${kept}`);
}
const at = args.findIndex(isSeed);
if (at !== -1) {
  const inline = args[at].startsWith('--seed=');
  const seed = inline ? args[at].slice('--seed='.length) : (args[at + 1] ?? '');
  if (!/^\d+$/.test(seed) || Number(seed) > MAX_SEED) {
    console.error(
      `--seed takes a whole number from 0 to ${MAX_SEED}, for example: npm start -- --seed 7`,
    );
    process.exit(1);
  }
  args.splice(at, inline ? 1 : 2);
  // The only way into the app: Expo inlines the EXPO_PUBLIC_* variables of this process in the bundle.
  env.EXPO_PUBLIC_MATCH_SEED = seed;
  console.log(`Every match starts from the seed ${seed}.`);
}

const expo = createRequire(import.meta.url).resolve('expo/bin/cli');
spawn(process.execPath, [expo, 'start', ...args], { stdio: 'inherit', env }).on('exit', (code) =>
  process.exit(code ?? 0),
);
