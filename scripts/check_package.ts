// dist/ の中身を確かめる。使う側の環境で読み込めなくなる間違いを、配る前に見つける。
import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { frameworks } from './frameworks.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
	exports: Record<string, string | Record<string, string>>;
	dependencies?: Record<string, string>;
	peerDependencies: Record<string, string>;
};

/** `'use client'`を付けるファイル（dist/ からの場所）。 */
const client_files: readonly string[] = ['react/Outline.js', 'react/OutlineSection.js'];
const problems: string[] = [];

for (const framework of frameworks) if (!manifest.exports[`./${framework}`]) problems.push(`package.json 公開口がありません：./${framework}`);
for (const [name, target] of Object.entries(manifest.exports)) {
	for (const path of typeof target === 'string' ? [target] : Object.values(target)) {
		if (globSync(path, { cwd: root }).length === 0) problems.push(`package.json ${name}の指すファイルがありません：${path}`);
	}
}

const packages = new Set(Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies }));
/** 型定義は、`.js`や`.svelte`の名前で参照する。 */
const candidates = (path: string) => [path, path.replace(/\.js$/, '.d.ts'), path.replace(/\.(\w+)$/, '.d.$1.ts')];

for (const file of globSync('**/*.*', { cwd: dist }).sort()) {
	const name = file.replaceAll('\\', '/');
	const text = readFileSync(join(dist, file), 'utf8');
	const report = (message: string) => problems.push(`dist/${name} ${message}`);

	const is_client = /^\s*(['"])use client\1/.test(text);
	if (is_client !== client_files.includes(name)) report(is_client ? "'use client'は要りません" : "'use client'がありません");
	if (name.endsWith('.json') && !name.startsWith('css/')) report('JSONは値に変えてください');

	for (const match of text.matchAll(/(?:\bfrom|\bimport)\s*\(?\s*(['"])([^'"\n]+)\1/g)) {
		const target = match[2]!;
		if (target.endsWith('.json')) report(`JSONを読み込んでいます：${target}`);
		else if (target.startsWith('.')) {
			const path = join(dist, dirname(file), target);
			if (relative(dist, path).startsWith('..')) report(`配布物の外を参照しています：${target}`);
			else if (!candidates(path).some(existsSync)) report(`参照先がありません：${target}`);
		} else if (!packages.has(target.split('/').slice(0, target.startsWith('@') ? 2 : 1).join('/'))) report(`peerDependenciesにないものを参照しています：${target}`);
	}
}

if (problems.length > 0) {
	console.error(`配布物に間違いがあります。\n${problems.join('\n')}`);
	process.exit(1);
}
