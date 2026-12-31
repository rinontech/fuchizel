import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { samples_url } from '../playwright.config.js';
import { frameworks } from '../scripts/frameworks.js';
import type { Framework } from '../scripts/frameworks.js';
import core from '../src/core/core.json' with { type: 'json' };
import { builds } from './samples/hugo/paths.js';
import { normalize } from './samples/normalize.js';
import { pages } from './samples/samples.js';
import type { PageName } from './samples/samples.js';

test.use({ baseURL: samples_url });
test.describe.configure({ mode: 'parallel' });

/** キーボードで移れるはずの場所。横に送る表とコードも含む。 */
const stops = 'a[href], button:enabled, input, .fz-scroll, .fz-code';

/** サーバーで書き出したHTMLを、ブラウザーで引き継ぐページ。 */
const hydrated: readonly Framework[] = ['react', 'vue'];

/** ブラウザーでJavaScriptを動かさないページ。説明文のIDを自動で作れず、入力に応じた動きもない。 */
const static_only: readonly Framework[] = ['astro', 'hugo'];

/** ページを開く。引き継ぐページは、終わるまで待つ（食い違いの警告は、引き継ぎの途中で出る）。 */
async function open(page: Page, framework: Framework, path: string): Promise<void> {
	await page.goto(path);
	if (hydrated.includes(framework)) await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
}

/** 検査するページの置き場所。Hugoは、版ごとに分ける。 */
const targets = frameworks.flatMap((framework): { framework: Framework; base: string }[] => (framework === 'hugo' ? builds.map(({ name }) => ({ framework, base: name })) : [{ framework, base: framework }]));

for (const { framework, base } of targets) {
	test.describe(base, () => {
		for (const page_name of Object.keys(pages) as PageName[]) {
			const path = `/${base}/${page_name}.html`;

			test(`${page_name}：期待するHTMLと一致し、警告が出ない`, async ({ page }) => {
				const problems: string[] = [];
				page.on('console', (message) => {
					if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
				});
				page.on('pageerror', (error) => problems.push(error.message));
				await open(page, framework, path);
				const samples = await page.locator('[data-sample]').evaluateAll(normalize);
				const drawn = pages[page_name].flatMap((section) => section.samples).filter((sample) => !(sample.generated_id && static_only.includes(framework)));
				expect(samples.map(({ name }) => name)).toEqual(drawn.map(({ name }) => name));
				for (const { name, html } of samples) expect.soft(html).toMatchSnapshot([`${name}.txt`]);
				expect(problems).toEqual([]);
			});

			for (const theme of ['light', 'dark'] as const) {
				for (const width of [320, 1280]) {
					test(`${page_name}：${theme}、幅${width}pxで崩れず、アクセシビリティの違反がない`, async ({ page }) => {
						await page.setViewportSize({ width, height: 900 });
						await open(page, framework, path);
						await page.evaluate((theme) => (document.documentElement.dataset.theme = theme), theme);
						await page.evaluate(() => document.fonts.ready);
						const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
						expect(overflow).toBe(0);
						const result = await new AxeBuilder({ page }).analyze();
						expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.html)])).toEqual([]);
					});
				}
			}

			test(`${page_name}：キーボードだけで、リンク、ボタン、入力、横に送る表とコードへ順に移れる`, async ({ page }) => {
				await open(page, framework, path);
				const count = await page.locator(stops).count();
				expect(count).toBeGreaterThan(0);
				const visited: number[] = [];
				for (let index = 0; index < count; index += 1) {
					await page.keyboard.press('Tab');
					visited.push(await page.evaluate((stops) => [...document.querySelectorAll(stops)].indexOf(document.activeElement!), stops));
				}
				expect(visited).toEqual(Array.from({ length: count }, (_, index) => index));
			});
		}

		if (!static_only.includes(framework)) {
			test('入力を直すとエラーが消える（S01a）', async ({ page }) => {
				await open(page, framework, `/${base}/index.html`);
				const input = page.getByLabel('長さ（分）');
				await expect(input).toHaveAttribute('aria-invalid', 'true');
				await expect(input).toHaveAccessibleDescription('数字で入力してください。例：20');
				await input.fill('20');
				await expect(input).not.toHaveAttribute('aria-invalid');
				await expect(input).not.toHaveAttribute('aria-describedby');
				await expect(page.getByText('数字で入力してください')).toHaveCount(0);
			});
		}
	});
}

test.describe('astroだけの検査', () => {
	test('書き出したものに、JavaScriptがない', () => {
		const output = fileURLToPath(new URL('../node_modules/.vite/samples/astro/', import.meta.url));
		expect(globSync('**/*.{js,mjs,cjs}', { cwd: output })).toEqual([]);
		const documents = globSync('**/*.html', { cwd: output });
		expect(documents.length).toBeGreaterThan(0);
		for (const name of documents) expect(readFileSync(`${output}${name}`, 'utf8')).not.toContain('<script');
	});

	test('間違った使い方はエラーになり、範囲の印はclassを付けた要素に付く', async ({ request }) => {
		const response = await request.get('/astro/checks.json');
		expect(await response.json()).toEqual({
			level_missing: core.errors.outline_level_missing,
			level_4: core.errors.outline_depth,
			error_without_id: core.errors.text_input_id,
			marks: [true, true, true, true]
		});
	});
});
