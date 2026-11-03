import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

// Copies the built plugin into a local vault so it can be used without a GitHub release.
// Override the vault with OBSIDIAN_VAULT=/path/to/vault.
const vault =
  process.env.OBSIDIAN_VAULT ?? join(homedir(), 'Documents', 'Obsidian');
const { id } = JSON.parse(readFileSync('manifest.json', 'utf8'));
const target = join(vault, '.obsidian', 'plugins', id);

export function deploy() {
  if (!existsSync(join(vault, '.obsidian'))) {
    throw new Error(`No .obsidian folder in ${vault}; set OBSIDIAN_VAULT`);
  }
  mkdirSync(target, { recursive: true });
  for (const file of ['main.js', 'manifest.json', 'styles.css']) {
    if (existsSync(file)) copyFileSync(file, join(target, file));
  }
  console.log(`deployed to ${target}`);
}

export const deployPlugin = {
  name: 'deploy',
  setup(build) {
    build.onEnd((result) => {
      if (result.errors.length === 0) deploy();
    });
  },
};
