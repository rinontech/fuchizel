// 値（tokens.css）とブランド方針の写しが、roadmap/specs/ の最新版と一致することを確かめる。
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);

const pairs = [
	{ target: 'src/css/tokens.css', prefix: 'fuchizel_tokens', extension: 'css' },
	{ target: 'docs/brand/fuchizel_brand.md', prefix: 'fuchizel_brand', extension: 'md' }
];

/** specs/ にある版のうち、番号が最大のファイル名。 */
function latest(prefix: string, extension: string): string | undefined {
	const pattern = new RegExp(`^${prefix}_v(\\d+)\\.${extension}$`);
	return readdirSync(new URL('roadmap/specs/', root))
		.flatMap((name) => {
			const version = pattern.exec(name)?.[1];
			return version ? [{ name, version: Number(version) }] : [];
		})
		.sort((a, b) => b.version - a.version)[0]?.name;
}

// 改行の違いは値の違いではないので、そろえてから行で比べる
const lines = (path: string) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n').split('\n');

const problems: string[] = [];
for (const { target, prefix, extension } of pairs) {
	const name = latest(prefix, extension);
	if (!name) problems.push(`roadmap/specs/ に ${prefix}_v{n}.${extension} がありません`);
	else if (!existsSync(new URL(target, root))) problems.push(`${target} がありません`);
	else {
		const source = lines(`roadmap/specs/${name}`);
		const copy = lines(target);
		const length = Math.max(source.length, copy.length);
		const at = Array.from({ length }, (_, index) => index).find((index) => source[index] !== copy[index]);
		if (at !== undefined) problems.push(`${target}:${at + 1} が roadmap/specs/${name} と違います`);
	}
}

if (problems.length > 0) {
	console.error(problems.join('\n'));
	process.exit(1);
}
