import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import { cpSync, mkdirSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  const resolvedOutputDir = resolve(outputDir);
  const gameSrc = resolve(__dirname, 'game');
  const screenshotsSrc = resolve(__dirname, 'screenshots');

  if (!existsSync(gameSrc)) {
    console.error(`Error: game directory not found at ${gameSrc}`);
    process.exit(1);
  }
  if (!existsSync(screenshotsSrc)) {
    console.error(`Error: screenshots directory not found at ${screenshotsSrc}`);
    process.exit(1);
  }

  console.log(`Clearing and preparing output directory ${resolvedOutputDir}...`);
  try {
    mkdirSync(resolvedOutputDir, { recursive: true });
    for (const entry of readdirSync(resolvedOutputDir)) {
      rmSync(resolve(resolvedOutputDir, entry), { recursive: true, force: true });
    }
  } catch (err) {
    console.error(`Error preparing output directory ${resolvedOutputDir}: ${(err as Error).message}`);
    process.exit(1);
  }
  
  console.log(`Copying game and screenshots to ${resolvedOutputDir}...`);
  cpSync(gameSrc, resolve(resolvedOutputDir, 'game'), { recursive: true });
  cpSync(screenshotsSrc, resolve(resolvedOutputDir, 'screenshots'), { recursive: true });

  console.log('Building dossier...');
  try {
    const dossierBytes = buildDossier(resolvedOutputDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    });

    writeFileSync(resolve(resolvedOutputDir, 'dossier.json'), dossierBytes);
    console.log(`Successfully wrote dossier.json (${dossierBytes.length} bytes) to ${resolvedOutputDir}.`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`Dossier refusal [limit: ${err.limit ?? 'none'}]: ${err.message}`);
    } else {
      console.error(`Dossier generation failed: ${(err as Error).message}`);
    }
    process.exit(1);
  }
}

main();
