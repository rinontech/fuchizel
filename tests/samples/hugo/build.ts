// Hugoの見本のサイトを、2つの版と、2つの読み込み方（themes/とモジュール）でビルドする。
// 配るのはthemes/の分で、モジュールの分は、同じ結果になるかを検査が比べる。
import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { ensure_hugo, hugo_versions } from '../../../scripts/hugo.js';
import { builds, module_output, root, served_output, site, themes } from './paths.js';
import { samples_json, shortcodes_markdown } from './export.js';

const source = join(root, 'tests/samples/hugo');
const samples_css = readFileSync(join(root, 'tests/samples/samples.css'), 'utf8');

rmSync(site, { recursive: true, force: true });

// `themes/`に置く形。モジュールが割り当てるものだけを写す
for (const path of ['go.mod', 'hugo.toml', 'package.hugo.json', 'src/css', 'src/core/core.json', 'src/hugo']) {
	cpSync(join(root, path), join(themes, 'fuchizel', path), { recursive: true });
}

// 書体は、samples.cssが読み込むものを、使うファイルだけ写す
const fonts = [...samples_css.matchAll(/@import "(@fontsource\/[^"]+)";/g)].map((match) => match[1]!);
for (const font of fonts) {
	const from = join(root, 'node_modules', font);
	const to = join(served_output, 'fontsource', font.replace('@fontsource/', ''));
	mkdirSync(dirname(to), { recursive: true });
	cpSync(from, to);
	for (const [, file] of readFileSync(from, 'utf8').matchAll(/url\(\.\/(files\/[^)]+)\)/g)) {
		cpSync(join(dirname(from), file!), join(dirname(to), file!));
	}
}
const links = fonts.map((font) => `/fontsource/${font.replace('@fontsource/', '')}`);

const files: Record<string, string> = {
	'assets/samples.json': samples_json(links),
	// Hugoは`@import`を解決しないので除き、残りの見た目だけを使う
	'assets/samples.css': samples_css.replace(/^@import .*\n/gm, ''),
	'content/_index.md': '---\ntitle: Hugo\nsample_page: index\n---\n',
	'content/edges.md': '---\ntitle: Hugo\nsample_page: edges\n---\n',
	'content/shortcodes.md': shortcodes_markdown()
};
const config = `locale = "ja"
title = "Hugo"
uglyURLs = true
disableKinds = ["taxonomy", "term", "rss", "sitemap", "404", "section"]
`;
const loading = {
	themes: `theme = "fuchizel"\nthemesDir = ${JSON.stringify(themes)}\n`,
	module: `[module]\nreplacements = "github.com/rinontech/fuchizel -> ${root.replaceAll('\\', '/').replace(/\/$/, '')}"\n[[module.imports]]\npath = "github.com/rinontech/fuchizel"\n`
};
for (const [mode, lines] of Object.entries(loading)) {
	const directory = join(site, mode);
	cpSync(join(source, 'layouts'), join(directory, 'layouts'), { recursive: true });
	for (const [path, text] of Object.entries({ ...files, 'hugo.toml': config + lines })) {
		mkdirSync(dirname(join(directory, path)), { recursive: true });
		writeFileSync(join(directory, path), text);
	}
}

const binaries = Object.fromEntries(await Promise.all(hugo_versions.map(async (version) => [version, await ensure_hugo(version)] as const)));

await Promise.all(builds.flatMap(({ version, name }) => Object.keys(loading).map(async (mode) => {
	const output = mode === 'themes' ? join(served_output, name) : join(module_output, name);
	const arguments_ = ['--source', join(site, mode), '--destination', output, '--baseURL', `http://localhost:4176/${name}/`, '--panicOnWarning', '--printPathWarnings', '--noBuildLock'];
	try {
		await promisify(execFile)(binaries[version]!, arguments_);
	} catch (error) {
		const { stdout, stderr } = error as { stdout?: string; stderr?: string };
		throw new Error(`Hugo ${version}（${mode}）\n${stdout}${stderr}`);
	}
})));
