// 色の直書きと、部品の中の`<style>`を探す。色はトークン（tokens.css）から引き、transparent と currentColor だけを許す。
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extname, join, relative } from 'node:path';
import { frameworks } from './frameworks.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const components = frameworks.map((framework) => `src/${framework}`);
const folders = ['src/css', 'src/core', ...components, 'src/routes'];
// 色の値を決めるファイルそのもの
const sources = new Set(['src/css/tokens.css', 'src/css/tokens.json']);

const names = `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen
darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray
darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia
gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender
lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink
lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta
maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise
mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red
rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow
springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`.split(/\s+/);

const hex = /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
const functions = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/gi;
const named = new RegExp(`(?<![\\w-])(?:${names.join('|')})(?![\\w-])`, 'gi');

/** 行の番号がずれないように、改行を残して消す。 */
const blank = (text: string) => text.replace(/[^\n]/g, ' ');

/** 色の名前を探す場所（CSSの宣言の値と、SVGの塗りの属性）。名前は部品のpropsやクラス名にも使うため、値だけを見る。 */
function values(text: string, extension: string): { at: number; value: string }[] {
	const found: { at: number; value: string }[] = [];
	const declarations = (css: string, offset: number) => {
		for (const match of css.matchAll(/(?<![\w-])[\w-]+\s*:\s*([^;{}]+)(?=[;}]|$)/g)) {
			const value = match[1]!;
			found.push({ at: offset + match.index + match[0].length - value.length, value });
		}
	};
	if (extension === '.css') declarations(text, 0);
	for (const match of text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) declarations(match[1]!, match.index + match[0].indexOf('>') + 1);
	for (const match of text.matchAll(/(?<![\w-])style=(["'])([\s\S]*?)\1/g)) declarations(match[2]!, match.index + 'style="'.length);
	for (const match of text.matchAll(/(?<![\w-])(?:fill|stroke|stop-color|flood-color|style:[\w-]+)=(["'])([\s\S]*?)\1/g)) {
		found.push({ at: match.index + match[0].indexOf(match[1]!) + 1, value: match[2]! });
	}
	return found;
}

const problems = new Set<string>();
const styles: string[] = [];
for (const folder of folders) {
	for (const entry of readdirSync(join(root, folder), { recursive: true, withFileTypes: true })) {
		if (!entry.isFile()) continue;
		const path = join(entry.parentPath, entry.name);
		const name = relative(root, path).replaceAll('\\', '/');
		if (sources.has(name)) continue;
		const text = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, blank);
		if (components.includes(folder)) for (const match of text.matchAll(/<style\b/g)) styles.push(`${name}:${text.slice(0, match.index).split('\n').length}`);
		const report = (at: number, color: string) => problems.add(`${name}:${text.slice(0, at).split('\n').length} ${color}`);
		for (const match of [...text.matchAll(hex), ...text.matchAll(functions)]) report(match.index, match[0]);
		for (const { at, value } of values(text, extname(name))) {
			// 変数の名前、引用符の中（書体名など）は色の指定ではない
			const bare = value.replace(/var\(\s*--[\w-]+|"[^"]*"|'[^']*'/g, blank);
			for (const match of bare.matchAll(named)) report(at + match.index, match[0]);
		}
	}
}

if (problems.size > 0) console.error(`色を直接書いています。トークンを参照してください。\n${[...problems].join('\n')}`);
if (styles.length > 0) console.error(`部品は見た目を持ちません。src/css/ に書いてください。\n${styles.join('\n')}`);
if (problems.size > 0 || styles.length > 0) process.exit(1);
