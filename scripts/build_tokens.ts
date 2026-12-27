// src/css/tokens.json から src/css/tokens.css を作る。--check を付けると、差があるときに失敗する。
import { readFileSync, writeFileSync } from 'node:fs';

type Value = string | { light: string; dark: string };
interface Token { name: string; value: Value }
interface Style { name: string; fontSize: string; lineHeight: string; fontWeight: number; letterSpacing?: string }
interface Tokens {
	color: { tokens: Token[] };
	type: { families: Record<string, string>; groups: { family: string; styles: Style[] }[] };
	spacing: { tokens: Token[] };
	radius: { tokens: Token[] };
	line: { tokens: Token[] };
}

const source = new URL('../src/css/tokens.json', import.meta.url);
const target = new URL('../src/css/tokens.css', import.meta.url);
const tokens: Tokens = JSON.parse(readFileSync(source, 'utf8'));

function css_value(value: Value, theme: 'light' | 'dark'): string {
	const raw = typeof value === 'string' ? value : value[theme];
	return raw.replace(/^\{(.+)\}$/, 'var(--$1)');
}

function block(selector: string, lines: string[]): string {
	return `${selector} {\n${lines.map((line) => `  ${line}\n`).join('')}}\n`;
}

function declaration(token: Token, theme: 'light' | 'dark' = 'light'): string {
	return `--${token.name}: ${css_value(token.value, theme)};`;
}

const colors = tokens.color.tokens;
const sizes = [...tokens.spacing.tokens, ...tokens.radius.tokens, ...tokens.line.tokens];
const fonts = Object.entries(tokens.type.families).map(([name, family]) => `--font-${name}: ${family};`);
const text_styles = tokens.type.groups.flatMap(({ family, styles }) =>
	styles.map((style) => {
		const spacing = style.letterSpacing ? ` letter-spacing: ${style.letterSpacing};` : '';
		return `.${style.name} { font-family: var(--font-${family}); font-size: ${style.fontSize}; line-height: ${style.lineHeight}; font-weight: ${style.fontWeight};${spacing} }\n`;
	})
);

const css = [
	'/* Fuchizel — generated from tokens.json */\n',
	block(':root, [data-theme="light"]', colors.map((token) => declaration(token))),
	block('[data-theme="dark"]', colors.filter((token) => typeof token.value !== 'string').map((token) => declaration(token, 'dark'))),
	block(':root', [...sizes.map((token) => declaration(token)), ...fonts]),
	...text_styles
].join('');

if (process.argv.includes('--check')) {
	if (readFileSync(target, 'utf8') !== css) {
		console.error('tokens.css が tokens.json と合っていません。bun run tokens を実行してください。');
		process.exit(1);
	}
} else {
	writeFileSync(target, css);
}
