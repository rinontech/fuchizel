import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { samples_url } from '../playwright.config.js';
import { sample_frameworks } from '../scripts/frameworks.js';
import type { Framework } from '../scripts/frameworks.js';
import { normalize } from './samples/normalize.js';
import { pages } from './samples/samples.js';
import type { PageName } from './samples/samples.js';

test.use({ baseURL: samples_url });
test.describe.configure({ mode: 'parallel' });

/** キーボードで移れるはずの場所。横に送る表とコードも含む。 */
const stops = 'a[href], button:enabled, input, .fz-scroll, .fz-code';

/** サーバーで書き出したHTMLを、ブラウザーで引き継ぐページ。 */
const hydrated: readonly Framework[] = ['react'];

/** ページを開く。引き継ぐページは、終わるまで待つ（食い違いの警告は、引き継ぎの途中で出る）。 */
async function open(page: Page, framework: Framework, path: string): Promise<void> {
	await page.goto(path);
	if (hydrated.includes(framework)) await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true');
}

for (const framework of sample_frameworks) {
	test.describe(framework, () => {
		for (const page_name of Object.keys(pages) as PageName[]) {
			const path = `/${framework}/${page_name}.html`;

			test(`${page_name}：期待するHTMLと一致し、警告が出ない`, async ({ page }) => {
				const problems: string[] = [];
				page.on('console', (message) => {
					if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
				});
				page.on('pageerror', (error) => problems.push(error.message));
				await open(page, framework, path);
				const samples = await page.locator('[data-sample]').evaluateAll(normalize);
				expect(samples.map(({ name }) => name)).toEqual(pages[page_name].flatMap((section) => section.samples.map(({ name }) => name)));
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

		test('入力を直すとエラーが消える（S01a）', async ({ page }) => {
			await open(page, framework, `/${framework}/index.html`);
			const input = page.getByLabel('長さ（分）');
			await expect(input).toHaveAttribute('aria-invalid', 'true');
			await expect(input).toHaveAccessibleDescription('数字で入力してください。例：20');
			await input.fill('20');
			await expect(input).not.toHaveAttribute('aria-invalid');
			await expect(input).not.toHaveAttribute('aria-describedby');
			await expect(page.getByText('数字で入力してください')).toHaveCount(0);
		});
	});
}
