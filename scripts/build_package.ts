// dist/ を作り直し、publint で配布物を確かめる。シェルの命令に頼らないので、どのOSでも同じに動く。
import { spawnSync } from 'node:child_process';
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

/** node_modules に入れた道具を、今のBunで動かす。 */
function run(...command: string[]): void {
	const { status } = spawnSync(process.execPath, ['run', ...command], { cwd: root, stdio: 'inherit' });
	if (status !== 0) process.exit(status ?? 1);
}

rmSync(new URL('../dist', import.meta.url), { recursive: true, force: true });
cpSync(new URL('../src/css', import.meta.url), new URL('../dist/css', import.meta.url), { recursive: true });
run('svelte-package', '-i', 'src/svelte', '-o', 'dist/svelte');
run('publint', '--strict');
