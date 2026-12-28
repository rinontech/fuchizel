// design/illustrator/ と書体をまとめて、配布用の fuchizel_illustrator_{版}.zip を作る。
// 書体はリポジトリに入れず、fonts.json の版を固定したURLから取得して、SHA-256 を確かめる。
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync, type Zippable } from 'fflate';

interface Font { path: string; url: string; sha256: string }

const root = fileURLToPath(new URL('../', import.meta.url));
const source = join(root, 'design/illustrator');
const { files: fonts }: { files: Font[] } = JSON.parse(readFileSync(join(source, 'fonts.json'), 'utf8'));
const { version }: { version: string } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

async function download({ path, url, sha256 }: Font): Promise<Uint8Array> {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${path}：取得できません（${response.status}）`);
	const data = new Uint8Array(await response.arrayBuffer());
	const actual = createHash('sha256').update(data).digest('hex');
	if (actual !== sha256) throw new Error(`${path}：SHA-256が合いません（期待 ${sha256}、実際 ${actual}）`);
	return data;
}

const entries: Zippable = {};
for (const entry of readdirSync(source, { recursive: true, withFileTypes: true })) {
	if (!entry.isFile() || entry.name.startsWith('.') || entry.name === 'fonts.json') continue;
	const file = join(entry.parentPath, entry.name);
	entries[relative(source, file).split(sep).join('/')] = readFileSync(file);
}
for (const name of ['LICENSE', 'NOTICE']) entries[name] = readFileSync(join(root, name));
for (const font of fonts) entries[`fonts/${font.path}`] = await download(font);

const name = `fuchizel_illustrator_${version}.zip`;
writeFileSync(join(root, name), zipSync(entries, { level: 9 }));
console.log(`${name}（${Object.keys(entries).length}ファイル）`);
