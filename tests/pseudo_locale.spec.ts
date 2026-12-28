import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { development_url } from '../playwright.config.js';

const toggle = (page: Page) => page.getByRole('button', { name: '疑似ロケールを切り替える' });

test.describe('開発サーバー', () => {
	test.use({ baseURL: development_url });

	for (const width of [320, 1280]) {
		test(`疑似ロケール、幅${width}pxで崩れず、囲まれていない文言がない`, async ({ page }) => {
			await page.addInitScript(() => localStorage.setItem('fuchizel_locale', 'ja-x-pseudo'));
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/');
			await expect(page.locator('html')).toHaveAttribute('lang', 'ja-x-pseudo');
			await page.evaluate(() => document.fonts.ready);

			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
			expect(overflow).toBe(0);
			// 横に送る表とコード、入力欄のほかに、中身がはみ出す要素がない。表題欄は枠線に重ねるので、枠線の太さまでは許す
			const clipped = await page.locator('main *').evaluateAll((elements) =>
				elements
					.filter((element) => element instanceof HTMLElement && !element.closest('.fz-scroll, .fz-code, input'))
					.filter((element) => element.clientWidth > 0 && element.scrollWidth > element.clientWidth + element.clientLeft)
					.map((element) => element.outerHTML.slice(0, 120))
			);
			expect(clipped).toEqual([]);

			const messages = await page.evaluate(() => {
				const found = [document.title];
				const texts = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
				while (texts.nextNode()) if (!texts.currentNode.parentElement!.closest('.fz-code')) found.push(texts.currentNode.textContent!);
				for (const element of document.querySelectorAll('main [aria-label]')) found.push(element.getAttribute('aria-label')!);
				for (const input of document.querySelectorAll('input')) found.push(input.value);
				return found.map((text) => text.trim()).filter((text) => /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(text));
			});
			expect(messages.length).toBeGreaterThan(50);
			expect(messages.filter((text) => !/^［.*］$/.test(text))).toEqual([]);
		});
	}

	test('ロケールを切り替えると、次に開いたときも残り、書き換えた入力は上書きしない', async ({ page }) => {
		const html = page.locator('html');
		const [task, minutes] = [page.locator('input').first(), page.locator('input').last()];
		await page.goto('/');
		await expect(html).toHaveAttribute('lang', 'ja');
		await expect(async () => {
			await toggle(page).click();
			await expect(html).toHaveAttribute('lang', 'ja-x-pseudo', { timeout: 500 });
		}).toPass();
		await expect(task).toHaveValue('［二番の情景を決める〜〜〜〜］');

		await page.reload();
		await expect(html).toHaveAttribute('lang', 'ja-x-pseudo');
		await minutes.fill('20');
		await toggle(page).click();
		await expect(html).toHaveAttribute('lang', 'ja');
		await expect(task).toHaveValue('二番の情景を決める');
		await expect(minutes).toHaveValue('20');
	});
});

test.describe('ビルドした見本ページ', () => {
	test('疑似ロケールが残らない', () => {
		const files = readdirSync('build', { recursive: true, encoding: 'utf8' }).filter((name) => /\.(?:html|js|css|json)$/.test(name));
		const contents = files.map((name) => ({ name, text: readFileSync(join('build', name), 'utf8') }));
		expect(contents.some(({ name, text }) => name.endsWith('.js') && text.includes('Fuchizelの部品'))).toBe(true);
		expect(contents.filter(({ text }) => /pseudo-?locale|x-pseudo|疑似|［|〜/.test(text)).map(({ name }) => name)).toEqual([]);
	});

	test('疑似ロケールが保存されていても、原文で表示する', async ({ page }) => {
		await page.addInitScript(() => localStorage.setItem('fuchizel_locale', 'ja-x-pseudo'));
		await page.goto('/');
		// 部品が動き出したあとに確かめる
		await expect(async () => {
			await page.getByLabel('長さ（分）').fill('20');
			await expect(page.getByText('数字で入力してください')).toHaveCount(0, { timeout: 500 });
		}).toPass();
		await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fuchizelの部品');
		await expect(toggle(page)).toHaveCount(0);
	});
});
