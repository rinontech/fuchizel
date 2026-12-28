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

test('幅320pxで、Outlineの中の長い語を折り返す', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 900 });
	await page.goto('/');
	const outlines = page.locator('.fz-outline');
	await expect(outlines).toHaveCount(2);
	const overflows = await outlines.evaluateAll((elements) =>
		elements.flatMap((outline) =>
			[...outline.querySelectorAll('h3, h4, h5, p')].map((element) => {
				element.textContent = 'fuchizel'.repeat(12);
				return element.scrollWidth - element.clientWidth;
			})
		)
	);
	expect(overflows.length).toBeGreaterThan(0);
	expect(overflows.filter((overflow) => overflow > 0)).toEqual([]);
});

test('Figureの表題欄は、広い画面で図の右下に重ね、狭い画面で図の下に並べる', async ({ page }) => {
	const boxes = () =>
		page.locator('.fz-figure').evaluate((frame) => {
			const box = (element: Element) => {
				const { left, right, top, bottom } = element.getBoundingClientRect();
				return { left, right, top, bottom };
			};
			return { frame: box(frame), figure: box(frame.querySelector('svg')!), title_block: box(frame.querySelector('.fz-title-block')!) };
		});

	await page.setViewportSize({ width: 481, height: 900 });
	await page.goto('/');
	const wide = await boxes();
	expect(wide.title_block.top).toBeLessThan(wide.figure.bottom);
	expect(wide.title_block.right).toBeCloseTo(wide.frame.right, 0);
	expect(wide.title_block.bottom).toBeCloseTo(wide.frame.bottom, 0);

	for (const width of [480, 320]) {
		await page.setViewportSize({ width, height: 900 });
		const narrow = await boxes();
		expect(narrow.title_block.top).toBeGreaterThanOrEqual(narrow.figure.bottom);
		expect(narrow.title_block.left).toBeCloseTo(narrow.frame.left, 0);
		expect(narrow.title_block.right).toBeCloseTo(narrow.frame.right, 0);
		expect(narrow.title_block.bottom).toBeCloseTo(narrow.frame.bottom, 0);
	}
});
