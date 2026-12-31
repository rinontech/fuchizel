// Hugoだけの検査。ショートコード、2つの読み込み方、間違った使い方。見本のサイトは、preview:samplesがビルドする。
import { expect, test } from '@playwright/test';
import { execFile } from 'node:child_process';
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { samples_url } from '../playwright.config.js';
import { ensure_hugo } from '../scripts/hugo.js';
import { ja } from '../src/routes/messages/ja.js';
import core from '../src/core/core.json' with { type: 'json' };
import { builds, module_output, served_output, themes } from './samples/hugo/paths.js';
import { normalize } from './samples/normalize.js';

test.use({ baseURL: samples_url });

const mistakes = {
	'levelがない': ['{{ with partial "fuchizel/outline_section.html" (dict "title" "t") }}{{ end }}', core.errors.outline_level_missing],
	'levelが4': ['{{ with partial "fuchizel/outline_section.html" (dict "title" "t" "level" 4) }}{{ end }}', core.errors.outline_depth],
	'errorがあってidがない': ['{{ partial "fuchizel/text_input.html" (dict "label" "l" "error" "e") }}', core.errors.text_input_id]
} as const;

for (const { version, name } of builds) {
	test.describe(`Hugo ${version}`, () => {
		test('themes/とモジュールで、同じものができる', () => {
			const output = join(served_output, name);
			const files = globSync('**/*', { cwd: output }).sort();
			expect(files.length).toBeGreaterThan(3);
			expect(globSync('**/*', { cwd: join(module_output, name) }).sort()).toEqual(files);
			for (const file of files) expect(readFileSync(join(module_output, name, file), 'utf8')).toBe(readFileSync(join(output, file), 'utf8'));
		});

		test('ショートコードが、部品と同じHTMLになる', async ({ page }) => {
			await page.goto(`/${name}/shortcodes.html`);
			const samples = await page.locator('[data-sample]').evaluateAll(normalize);
			const nested = samples.pop()!;
			expect(nested.name).toBe('nested');
			expect(samples.length).toBeGreaterThan(0);
			for (const { name, html } of samples) expect.soft(html).toMatchSnapshot([`${name}.txt`]);

			// 入れ子にしたショートコードは、外側の枠の中に残る
			const frame = page.locator('[data-sample="nested"] > .fz-frame.is-padded.fz-shadow.extra#nested');
			await expect(frame.locator('> p')).toHaveText(ja['sample.frame.shadow_body']);
			await expect(frame.locator('> .fz-notice strong').first()).toHaveText(ja['sample.notice.info_title']);
			await expect(frame.locator('> .fz-notice div > strong').last()).toHaveText(ja['sample.notice.info_body']);
		});

		for (const [mistake, [template, message]] of Object.entries(mistakes)) {
			test(`${mistake}と、ビルドが止まる`, async ({}, test_info) => {
				const source = test_info.outputPath('site');
				mkdirSync(join(source, 'layouts'), { recursive: true });
				writeFileSync(join(source, 'hugo.toml'), `theme = "fuchizel"\nthemesDir = ${JSON.stringify(themes)}\ndisableKinds = ["taxonomy", "term", "rss", "sitemap", "404", "section"]\n`);
				writeFileSync(join(source, 'layouts/all.html'), template);
				const build = promisify(execFile)(await ensure_hugo(version), ['--source', source, '--noBuildLock']);
				await expect(build).rejects.toMatchObject({ code: 1, stderr: expect.stringContaining(message) });
			});
		}
	});
}
