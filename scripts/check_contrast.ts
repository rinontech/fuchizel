// 文字と背景は4.5:1、枠、フォーカス、寸法線は3:1を、明暗とも満たすことを計算する。
// border-subtle は字下げの案内線にだけ使う装飾なので、対象にしない。
import { readFileSync } from 'node:fs';

type Theme = 'light' | 'dark';
interface Token { name: string; value: string | Record<Theme, string> }

const tokens: { color: { tokens: Token[] } } = JSON.parse(readFileSync(new URL('../src/css/tokens.json', import.meta.url), 'utf8'));
const colors = new Map(tokens.color.tokens.map((token) => [token.name, token.value]));

const surfaces = ['background', 'layer-01', 'layer-02'];
const faces = ['figure-green', 'figure-rose', 'figure-slate'];

const text = 4.5;
const line = 3;
const pairs: [foregrounds: string[], backgrounds: string[], minimum: number][] = [
	// 文字
	[['text-primary', 'text-secondary', 'link-primary', 'support-error'], surfaces, text],
	[['text-on-color'], ['button-primary', 'button-primary-hover', 'button-primary-active'], text],
	[['on-selected'], ['selected'], text],
	[['figure-line', 'on-selected'], faces, text],
	[['code-keyword', 'code-function', 'code-type', 'code-string'], ['layer-01'], text],
	// 枠と記号
	[['border-strong'], surfaces, line],
	[['button-primary', 'button-primary-hover', 'button-primary-active'], ['background', 'layer-01'], line],
	[['support-warning', 'support-info', 'support-success'], ['background', 'layer-01'], line],
	[['figure-line'], ['figure-object'], line],
	[['dimension-line'], surfaces, line],
	// フォーカスの輪。外側に出す部品は置いた面と、内側に出すHeaderとTreeNavはその部品の面と接する
	[['focus'], surfaces, line],
	[['text-primary'], ['layer-01', 'layer-02'], line],
	[['on-selected'], ['selected'], line]
];

function resolve(name: string, theme: Theme): string {
	const value = colors.get(name);
	if (value === undefined) throw new Error(`色 ${name} がありません`);
	const raw = typeof value === 'string' ? value : value[theme];
	return raw.startsWith('{') ? resolve(raw.slice(1, -1), theme) : raw;
}

/** WCAGの相対輝度。 */
function luminance(hex: string): number {
	const [red, green, blue] = [1, 3, 5].map((at) => {
		const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
		return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	}) as [number, number, number];
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function ratio(first: string, second: string): number {
	const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a) as [number, number];
	return (light + 0.05) / (dark + 0.05);
}

const problems = new Set<string>();
for (const theme of ['light', 'dark'] as const) {
	for (const [foregrounds, backgrounds, minimum] of pairs) {
		for (const foreground of foregrounds) {
			for (const background of backgrounds) {
				const value = ratio(resolve(foreground, theme), resolve(background, theme));
				// 切り上げた表示が基準を満たして見えないように、比率は切り捨てる
				if (value < minimum) problems.add(`${theme}: ${background} の上の ${foreground} が ${Math.floor(value * 100) / 100}:1（${minimum}:1以上）`);
			}
		}
	}
}

if (problems.size > 0) {
	console.error([...problems].join('\n'));
	process.exit(1);
}
