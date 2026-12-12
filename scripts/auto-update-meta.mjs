/**
 * Master Auto-Update Pipeline for TFT Set 19 Trainer PWA.
 * Checks latest Riot DataDragon patch, refreshes augments, classifies tiers from official PNGs,
 * analyzes all 345 augment synergy profiles, and writes public/meta-manifest.json.
 *
 * Usage: npm run sync:all
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function main() {
  console.log('1/4 Checking latest Riot DataDragon version...');
  const versions = await (await fetch('https://ddragon.leagueoflegends.com/api/versions.json')).json();
  const latestVersion = versions[0];
  console.log('Latest Riot DataDragon version:', latestVersion);

  console.log('2/4 Syncing Set 19 Augments (VI/EN)...');
  execFileSync(process.execPath, [path.join(__dirname, 'sync-augments-ddragon.mjs')], { stdio: 'inherit' });

  console.log('3/4 Classifying Silver/Gold/Prismatic tiers from official icons...');
  execFileSync(process.execPath, [path.join(__dirname, 'classify-augment-tiers.mjs')], { stdio: 'inherit' });

  console.log('4/4 Analyzing deep synergy profiles for all augments...');
  execFileSync(process.execPath, [path.join(__dirname, 'analyze-345-augments.mjs')], { stdio: 'inherit' });

  const manifest = {
    ddragonVersion: latestVersion,
    setNumber: 19,
    setName: 'Prismatic Tour',
    syncedAt: new Date().toISOString(),
  };
  await fs.writeFile(
    path.join(ROOT, 'public/meta-manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );
  console.log('Auto-sync complete! Updated public/meta-manifest.json:', manifest);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
