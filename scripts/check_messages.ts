// 見本ページの辞書にある未使用のキーと、文言の直書きを探す。キーと置き換えの名前の誤りは、型の検査が見つける。
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';
import { parse } from 'svelte/compiler';
import { frameworks } from './frameworks.js';
import { ja, ja_development } from '../src/routes/messages/ja.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dictionary = 'src/routes/messages/';
const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;

interface Node { type: string; start: number; [key: string]: unknown }

const is_node = (value: unknown): value is Node => typeof value === 'object' && value !== null && typeof (value as Node).type === 'string';

/** 見本のコードは、文言ではないので調べない（`CodePart[]`の変数と、`CodeBlock`に渡す`code`）。 */
function is_sample_code(node: Node, source: string): boolean {
	if (node.type === 'VariableDeclarator') {
		const { start, end } = node.id as { start: number; end: number };
		return /:\s*(?:readonly\s+)?CodePart\[\]$/.test(source.slice(start, end));
	}
	return node.type === 'Component' && node.name === 'CodeBlock';
}

/** 文字列を1つずつ渡す。コメントは構文木の文字列に入らないので、対象にならない。 */
function each_string(value: unknown, source: string, visit: (text: string, at: number) => void): void {
	if (Array.isArray(value)) {
		for (const item of value) each_string(item, source, visit);
		return;
	}
	if (typeof value !== 'object' || value === null) return;
	if (is_node(value)) {
		if (value.type === 'Text') visit(value.data as string, value.start + Math.max(0, (value.raw as string).search(/\S/)));
		else if (value.type === 'Literal' && typeof value.value === 'string') visit(value.value, value.start);
		else if (value.type === 'TemplateElement') visit((value.value as { raw: string }).raw, value.start);
		if (is_sample_code(value, source)) {
			const attributes = (value.attributes ?? []) as Node[];
			each_string(attributes.filter((attribute) => attribute.name !== 'code'), source, visit);
			return;
		}
	}
	for (const child of Object.values(value)) each_string(child, source, visit);
}

const unused = new Set<string>([...Object.keys(ja), ...Object.keys(ja_development)]);
const direct: string[] = [];

for (const folder of ['src/routes', 'src/svelte']) {
	for (const entry of readdirSync(join(root, folder), { recursive: true, withFileTypes: true })) {
		const path = join(entry.parentPath, entry.name);
		const name = relative(root, path).replaceAll('\\', '/');
		if (!entry.isFile() || name.startsWith(dictionary)) continue;
		if (!/\.(?:svelte|ts)$/.test(name)) continue;

		const text = readFileSync(path, 'utf8');
		const prefix = name.endsWith('.ts') ? '<script lang="ts">' : '';
		const source = prefix ? `${prefix}${text}</script>` : text;
		const { fragment, instance, module } = parse(source, { modern: true, filename: name });
		each_string([fragment, instance, module], source, (value, at) => {
			unused.delete(value);
			if (japanese.test(value)) direct.push(`${name}:${source.slice(0, at).split('\n').length} ${value.trim()}`);
		});
	}
}

// src/core/とほかのフレームワークは、構文に頼らずに調べる。開発者向けのエラー文は core.json にあるので、コメントのほかに日本語はない
const others = frameworks.filter((framework) => framework !== 'svelte').map((framework) => `src/${framework}`);
for (const folder of ['src/core', ...others]) {
	for (const entry of readdirSync(join(root, folder), { recursive: true, withFileTypes: true })) {
		if (!entry.isFile() || entry.name.endsWith('.json')) continue;
		const path = join(entry.parentPath, entry.name);
		// 文字列の中の`//`（URLなど）はコメントではないので、文字列は先に読んで残す
		const text = readFileSync(path, 'utf8').replace(
			/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|\/\/.*/g,
			(match) => (/^(?:\/|<)/.test(match) ? match.replace(/[^\n]/g, ' ') : match)
		);
		for (const [index, line] of text.split('\n').entries()) {
			if (japanese.test(line)) direct.push(`${relative(root, path).replaceAll('\\', '/')}:${index + 1} ${line.trim()}`);
		}
	}
}

if (direct.length > 0) console.error(`文言を直接書いています。見本ページは辞書から引き、部品はpropsで受け取ってください。\n${direct.join('\n')}`);
if (unused.size > 0) console.error(`使っていないキーがあります。\n${[...unused].map((key) => `${dictionary}ja.ts ${key}`).join('\n')}`);
if (direct.length > 0 || unused.size > 0) process.exit(1);
