// tokens.json と design/figures.json から、Illustrator用の色見本（.ase）、SVG、スクリプト用データを作る。
// --check を付けると、差があるときに失敗する。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import svgpath from 'svgpath';

type Theme = 'light' | 'dark';
interface Token { name: string; value: string | Record<Theme, string> }
interface Style { name: string; fontSize: string; lineHeight: string; fontWeight: number; letterSpacing?: string }
interface Tokens {
	color: { tokens: Token[] };
	type: { groups: { family: string; styles: Style[] }[] };
	line: { tokens: { name: string; value: string }[] };
}
interface Element {
	class: string; color?: string; joint?: boolean;
	x?: number; y?: number; width?: number; height?: number;
	cx?: number; cy?: number; r?: number; d?: string;
}
interface Figure { name: string; width: number; height: number; elements: Element[] }
interface Paint { fill?: string; stroke?: string; width?: number; dashes?: number[] }

const root = new URL('../', import.meta.url);
const output = new URL('design/illustrator/', root);
const tokens: Tokens = JSON.parse(readFileSync(new URL('src/css/tokens.json', root), 'utf8'));
const figures: Figure[] = JSON.parse(readFileSync(new URL('design/figures.json', root), 'utf8'));
const themes: Theme[] = ['light', 'dark'];

const colors = new Map(tokens.color.tokens.map((token) => [token.name, token.value]));
const palette = tokens.color.tokens.filter((token) => typeof token.value === 'string' && token.value.startsWith('#'));
const roles = tokens.color.tokens.filter((token) => !palette.includes(token));
const line = Object.fromEntries(tokens.line.tokens.map((token) => [token.name, Number.parseFloat(token.value)]));

function resolve(name: string, theme: Theme): string {
	const value = colors.get(name);
	if (value === undefined) throw new Error(`色 ${name} がありません`);
	const raw = typeof value === 'string' ? value : value[theme];
	return raw.startsWith('{') ? resolve(raw.slice(1, -1), theme) : raw;
}

function rgb(hex: string): [number, number, number] {
	return [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)) as [number, number, number];
}

// 図版の線と面。色は役割の名前で持つ
const paints: Record<string, Paint> = {
	icon_ground: {},
	icon_object: { fill: 'figure-object', stroke: 'figure-line', width: 7 },
	icon_line: { stroke: 'figure-line', width: 7 },
	object: { fill: 'figure-object', stroke: 'figure-line', width: line['line-figure'] },
	stroke: { stroke: 'figure-line', width: line['line-figure'] },
	handle_outer: { stroke: 'figure-line', width: 26 },
	handle_inner: { stroke: 'figure-object', width: 20 },
	center: { stroke: 'figure-line', width: line['line-guide'], dashes: [18, 5, 4, 5] },
	dimension: { stroke: 'dimension-line', width: line['line-guide'] }
};

function paint_of(element: Element): Paint {
	const paint = paints[element.class];
	if (!paint) throw new Error(`描き方 ${element.class} がありません`);
	return element.color ? { ...paint, fill: element.color } : paint;
}

function svg(figure: Figure, theme: Theme): string {
	const shapes = figure.elements.map((element) => {
		const paint = paint_of(element);
		const attributes = [
			`fill="${paint.fill ? resolve(paint.fill, theme) : 'none'}"`,
			paint.stroke && `stroke="${resolve(paint.stroke, theme)}" stroke-width="${paint.width}"`,
			paint.dashes && `stroke-dasharray="${paint.dashes.join(' ')}"`,
			element.joint && 'stroke-linejoin="round"'
		].filter(Boolean).join(' ');
		if (element.d) return `  <path d="${element.d}" ${attributes}/>`;
		if (element.r) return `  <circle cx="${element.cx}" cy="${element.cy}" r="${element.r}" ${attributes}/>`;
		return `  <rect x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" ${attributes}/>`;
	});
	const { name, width, height } = figure;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n  <title>${name}</title>\n${shapes.join('\n')}\n</svg>\n`;
}

/** パスを、点と前後のハンドル [x, y, 入x, 入y, 出x, 出y] の並びにする。 */
function points(d: string): { closed: boolean; points: number[][] } {
	const result: number[][] = [];
	let closed = false;
	svgpath(d).abs().unarc().unshort().iterate((segment, _index, x, y) => {
		const [command, ...values] = segment as [string, ...number[]];
		const n = values.map((value) => Math.round(value * 1000) / 1000);
		const add = (px: number, py: number) => result.push([px, py, px, py, px, py]);
		if (command === 'M' || command === 'L') add(n[0]!, n[1]!);
		else if (command === 'H') add(n[0]!, y);
		else if (command === 'V') add(x, n[0]!);
		else if (command === 'C') {
			result.at(-1)!.splice(4, 2, n[0]!, n[1]!);
			result.push([n[4]!, n[5]!, n[2]!, n[3]!, n[4]!, n[5]!]);
		} else if (command === 'Z' || command === 'z') closed = true;
		else throw new Error(`パスの命令 ${command} には対応していません`);
	});
	return { closed, points: result };
}

function utf16(text: string): Buffer {
	return Buffer.from(`${text}\0`, 'utf16le').swap16();
}

function ase_block(type: number, body: Buffer): Buffer {
	const head = Buffer.alloc(6);
	head.writeUInt16BE(type, 0);
	head.writeUInt32BE(body.length, 2);
	return Buffer.concat([head, body]);
}

function u16(value: number): Buffer {
	const buffer = Buffer.alloc(2);
	buffer.writeUInt16BE(value);
	return buffer;
}

/** Adobe Swatch Exchange。色はすべてグローバルカラーにする。 */
function ase(groups: { name: string; colors: [name: string, hex: string][] }[]): Buffer {
	const blocks = groups.flatMap((group) => [
		ase_block(0xc001, Buffer.concat([u16(group.name.length + 1), utf16(group.name)])),
		...group.colors.map(([name, hex]) => {
			const values = Buffer.alloc(12);
			rgb(hex).forEach((value, index) => values.writeFloatBE(value / 255, index * 4));
			return ase_block(0x0001, Buffer.concat([u16(name.length + 1), utf16(name), Buffer.from('RGB '), values, u16(0)]));
		}),
		ase_block(0xc002, Buffer.alloc(0))
	]);
	const head = Buffer.alloc(12);
	head.write('ASEF', 0, 'ascii');
	head.writeUInt16BE(1, 4);
	head.writeUInt32BE(blocks.length, 8);
	return Buffer.concat([head, ...blocks]);
}

function script_data(): string {
	const px = (value: string) => Number.parseFloat(value);
	const data = {
		roles: Object.fromEntries(themes.map((theme) => [theme, roles.map(({ name }) => [name, ...rgb(resolve(name, theme))])])),
		palette: palette.map(({ name }) => [name, ...rgb(resolve(name, 'light'))]),
		line,
		text: tokens.type.groups.flatMap(({ family, styles }) => styles.map((style) => ({
			name: style.name, family, size: px(style.fontSize), leading: px(style.lineHeight), weight: style.fontWeight,
			tracking: style.letterSpacing ? Math.round((px(style.letterSpacing) / px(style.fontSize)) * 1000) : 0
		}))),
		figures: figures.map(({ name, width, height, elements }) => ({
			name, width, height,
			elements: elements.map((element) => {
				const { d, color: _color, class: kind, ...shape } = element;
				const { width: width_of_line, ...paint } = paint_of(element);
				return { kind, ...shape, ...paint, width_of_line, ...(d && { path: points(d) }) };
			})
		}))
	};
	return `\uFEFF// scripts/build_illustrator.ts が作るファイル。直接直さない。\nvar FUCHIZEL_DATA = ${JSON.stringify(data, null, 1)};\n`;
}

const files = new Map<string, string | Buffer>();
files.set('lib/fuchizel_data.jsxinc', script_data());
for (const theme of themes) {
	files.set(`swatches/fuchizel_${theme}.ase`, ase([{ name: `fuchizel ${theme}`, colors: roles.map(({ name }) => [name, resolve(name, theme)]) }]));
	for (const figure of figures) files.set(`svg/${theme}/${figure.name}.svg`, svg(figure, theme));
}
const hues = [...new Set(palette.map(({ name }) => name.replace(/-\d+$/, '')))];
files.set('swatches/fuchizel_palette.ase', ase(hues.map((hue) => ({
	name: `fuchizel ${hue}`,
	colors: palette.filter(({ name }) => name.replace(/-\d+$/, '') === hue).map(({ name }) => [name, resolve(name, 'light')])
}))));

const stale: string[] = [];
for (const [name, content] of files) {
	const path = fileURLToPath(new URL(name, output));
	const next = Buffer.from(content);
	if (process.argv.includes('--check')) {
		if (!existsSync(path) || !readFileSync(path).equals(next)) stale.push(name);
	} else {
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, next);
	}
}
if (stale.length > 0) {
	console.error(`元データと合っていません。bun run illustrator を実行してください。\n${stale.join('\n')}`);
	process.exit(1);
}
