// dist/ を作り直し、publint で配布物を確かめる。シェルの命令に頼らないので、どのOSでも同じに動く。
import { spawnSync } from 'node:child_process';
import { cpSync, globSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frameworks } from './frameworks.js';
import type { Framework } from './frameworks.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');

/** node_modules に入れた道具を、今のBunで動かす。 */
function run(...command: string[]): void {
	const { status } = spawnSync(process.execPath, ['run', ...command], { cwd: root, stdio: 'inherit' });
	if (status !== 0) process.exit(status ?? 1);
}

/** `src/core/`への参照を、配布物の中の場所に向ける。JSONは値に変えてあるので、`.js`を読む。 */
function point_to_core(folder: string): void {
	for (const name of globSync('**/*.{js,ts,svelte}', { cwd: folder })) {
		const path = join(folder, name);
		const core = relative(dirname(path), join(dist, 'core')).replaceAll('\\', '/') || '.';
		const text = readFileSync(path, 'utf8');
		const pointed = text
			.replace(/(from\s+['"])(?:\.\.\/)+core\//g, `$1${core}/`)
			.replace(/(from\s+['"][^'"]+\/core)\.json(['"])\s+with\s*\{\s*type:\s*['"]json['"]\s*\}/g, '$1.js$2');
		if (pointed !== text) writeFileSync(path, pointed);
	}
}

function build_core(): void {
	run('tsc', '-p', 'src/core');
	// JSONの読み込み方は使う側の環境で違うので、値に変える
	const json = join(dist, 'core/core.json');
	writeFileSync(join(dist, 'core/core.js'), `export default ${readFileSync(json, 'utf8').trim()};\n`);
	rmSync(json);
	point_to_core(join(dist, 'core'));
}

const builders: Record<Framework, () => void> = {
	svelte() {
		run('svelte-package', '-i', 'src/svelte', '-o', 'dist/svelte');
		point_to_core(join(dist, 'svelte'));
	},
	// `'use client'`をファイルごとに保てるように、まとめずに1ファイルずつ変換する
	react() {
		// `src/core/`の分も一緒に書き出されるので、一時的な置き場に出して、部品の分だけを写す
		const emitted = join(root, 'node_modules/.cache/fuchizel');
		rmSync(emitted, { recursive: true, force: true });
		run('tsc', '-p', 'src/react');
		cpSync(join(emitted, 'react'), join(dist, 'react'), { recursive: true });
		point_to_core(join(dist, 'react'));
	}
};

rmSync(dist, { recursive: true, force: true });
cpSync(join(root, 'src/css'), join(dist, 'css'), { recursive: true });
build_core();
// svelte-packageは、公開口のファイルがそろっていないと警告するので、Svelteを最後に作る
for (const framework of frameworks.toReversed()) builders[framework]();
run('publint', '--strict');
