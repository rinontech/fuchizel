// dist/ を作り直し、publint で配布物を確かめる。シェルの命令に頼らないので、どのOSでも同じに動く。
import { spawnSync } from 'node:child_process';
import { cpSync, globSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformWithOxc } from 'vite';
import { compileScript, parse } from 'vue/compiler-sfc';
import { packaged } from './frameworks.js';
import type { PackagedFramework } from './frameworks.js';
import { vue_fs } from './vue_fs.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');

/** node_modules に入れた道具を、今のBunで動かす。 */
function run(...command: string[]): void {
	const { status } = spawnSync(process.execPath, ['run', ...command], { cwd: root, stdio: 'inherit' });
	if (status !== 0) process.exit(status ?? 1);
}

/** `src/core/`への参照を、配布物の中の場所に向ける。JSONは値に変えてあるので、`.js`を読む。 */
function point_to_core(folder: string): void {
	for (const name of globSync('**/*.{js,ts,svelte,astro}', { cwd: folder })) {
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

/** `tsc`で変換する。`src/core/`の分も一緒に書き出されるので、一時的な置き場に出して、部品の分だけを写す。 */
function emit(framework: PackagedFramework, ...options: string[]): string {
	const emitted = join(root, 'node_modules/.cache/fuchizel');
	const folder = join(dist, framework);
	rmSync(emitted, { recursive: true, force: true });
	run('tsc', '-p', `src/${framework}`, ...options);
	cpSync(join(emitted, framework), folder, { recursive: true });
	return folder;
}

const builders: Record<PackagedFramework, () => void | Promise<void>> = {
	// `.astro`は使う側でビルドするので、変換せずに写す
	astro() {
		const folder = join(dist, 'astro');
		cpSync(join(root, 'src/astro'), folder, { recursive: true, filter: (source) => !source.endsWith('tsconfig.json') });
		point_to_core(folder);
	},
	svelte() {
		run('svelte-package', '-i', 'src/svelte', '-o', 'dist/svelte');
		point_to_core(join(dist, 'svelte'));
	},
	// `'use client'`をファイルごとに保てるように、まとめずに1ファイルずつ変換する
	react() {
		point_to_core(emit('react'));
	},
	// `tsc`は、`.vue`からは型定義だけを出す。JavaScriptは、Vueのコンパイラーで1ファイルずつ作る
	async vue() {
		const folder = emit('vue', '--runExternalCode');
		for (const file of globSync('*.vue', { cwd: join(root, 'src/vue') })) {
			const filename = join(root, 'src/vue', file);
			const { descriptor, errors } = parse(readFileSync(filename, 'utf8'), { filename });
			if (errors[0]) throw errors[0];
			const { content } = compileScript(descriptor, { id: file, inlineTemplate: true, isProd: true, fs: vue_fs });
			const { code } = await transformWithOxc(content, `${filename}.ts`, { target: 'es2022', sourcemap: false });
			const name = file.replace(/\.vue$/, '');
			writeFileSync(join(folder, `${name}.js`), code);
			renameSync(join(folder, `${name}.d.vue.ts`), join(folder, `${name}.d.ts`));
		}
		for (const file of globSync('*.{js,ts}', { cwd: folder })) {
			const path = join(folder, file);
			writeFileSync(path, readFileSync(path, 'utf8').replace(/(from\s+['"]\.\/\w+)\.vue(['"])/g, '$1.js$2'));
		}
		point_to_core(folder);
	}
};

rmSync(dist, { recursive: true, force: true });
cpSync(join(root, 'src/css'), join(dist, 'css'), { recursive: true });
build_core();
// svelte-packageは、公開口のファイルがそろっていないと警告するので、Svelteを最後に作る
for (const framework of packaged.toReversed()) await builders[framework]();
run('publint', '--strict');
