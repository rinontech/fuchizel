import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const colorScheme of ['light', 'dark'] as const) {
	for (const width of [320, 1280]) {
		test(`${colorScheme}、幅${width}pxで崩れず、アクセシビリティの違反がない`, async ({ page }) => {
			await page.emulateMedia({ colorScheme });
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/');
			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
			expect(overflow).toBe(0);
			const result = await new AxeBuilder({ page }).analyze();
			expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.html)])).toEqual([]);
		});
	}
}

test('入力を直すとエラーが消える', async ({ page }) => {
	await page.goto('/');
	const input = page.getByLabel('長さ（分）');
	await expect(input).toHaveAttribute('aria-invalid', 'true');
	await expect(input).toHaveAccessibleDescription('数字で入力してください。例：20');
	await input.fill('20');
	await expect(input).not.toHaveAttribute('aria-invalid');
	await expect(page.getByText('数字で入力してください')).toHaveCount(0);
});

test('現在地は、同じページと上の階層を区別する', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('navigation', { name: '見本の案内' }).getByRole('link', { name: '作品' })).toHaveAttribute('aria-current', 'true');
	await expect(page.getByRole('link', { name: 'ひととき' })).toHaveAttribute('aria-current', 'page');
});
