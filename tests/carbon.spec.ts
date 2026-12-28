import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { carbon_url } from '../playwright.config.js';

test.use({ baseURL: carbon_url });
test.describe.configure({ mode: 'parallel' });

type Property = 'background-color' | 'color' | 'border-top-color' | 'border-bottom-color';

/** その場所で、Fuchizelの変数が指す色。 */
const token = (zone: Locator, name: string) =>
	zone.evaluate((element, name) => {
		const probe = element.appendChild(document.createElement('i'));
		probe.style.color = `var(--${name})`;
		const { color } = getComputedStyle(probe);
		probe.remove();
		return color;
	}, name);

async function expect_colors(zone: Locator, expected: [target: Locator, property: Property, name: string][]) {
	for (const [target, property, name] of expected) await expect(target, `${property}は${name}`).toHaveCSS(property, await token(zone, name));
}

/** Fuchizelの段階にない色が残っている場所。Shadow DOMの中も調べる。 */
const foreign_colors = (zone: Locator) =>
	zone.evaluate((root) => {
		const palette = new Set<string>();
		const probe = document.body.appendChild(document.createElement('i'));
		for (const family of ['green', 'rose', 'slate', 'red', 'yellow', 'blue']) {
			for (let step = 10; step <= 100; step += 10) {
				probe.style.color = `var(--${family}-${step})`;
				palette.add(getComputedStyle(probe).color);
			}
		}
		probe.style.color = 'var(--white)';
		palette.add(getComputedStyle(probe).color);
		probe.remove();

		const elements: Element[] = [];
		const collect = (parent: Element | ShadowRoot) => {
			for (const element of parent.querySelectorAll('*')) {
				elements.push(element);
				if (element.shadowRoot) collect(element.shadowRoot);
			}
		};
		collect(root);

		const found = new Set<string>();
		for (const element of elements) {
			if (!element.checkVisibility({ visibilityProperty: true }) || element.closest('.cds--visually-hidden, .bx--visually-hidden')) continue;
			// Carbonが直接書いている色：注意の記号の中の線と、Modalの後ろを覆う面
			if (element.matches('[class*="icon--warning"] path, [class*="icon--warn"] path')) continue;
			for (const pseudo of [undefined, '::before', '::after']) {
				const style = getComputedStyle(element, pseudo);
				if (pseudo && style.content === 'none') continue;
				const colors = [style.boxShadow];
				if (!element.matches('.bx--modal')) colors.push(style.backgroundColor);
				// 文字の色は、文字を直接持つ要素だけを見る
				if ([...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim()) || element.matches('input[type=text]')) colors.push(style.color);
				if (element instanceof SVGElement) colors.push(style.fill, style.stroke);
				if (style.outlineStyle !== 'none') colors.push(style.outlineColor);
				for (const side of ['top', 'right', 'bottom', 'left']) {
					if (parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0) colors.push(style.getPropertyValue(`border-${side}-color`));
				}
				for (const color of colors.flatMap((value) => value.match(/[a-z-]+\([^)]*\)/g) ?? [])) {
					if (!palette.has(color) && !/^rgba\(.*, 0\)$/.test(color)) found.add(`${color} ${element.tagName}.${element.getAttribute('class')}${pseudo ?? ''}`);
				}
			}
		}
		return [...found];
	});

const expect_no_foreign_colors = (zone: Locator) => expect.poll(() => foreign_colors(zone)).toEqual([]);

async function expect_accessible(page: Page) {
	// @carbon/web-componentsのDatePickerが、フォーカスの移動のために置く名前のないリンクを除く
	const { violations } = await new AxeBuilder({ page }).exclude({ fromShadowDom: ['cds-date-picker', '.cds--visually-hidden'] }).analyze();
	expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html, failureSummary }) => [html, failureSummary])])).toEqual([]);
}

for (const theme of ['light', 'dark'] as const) {
	for (const [id, name] of [['page', 'ページ全体'], ['partial', '逆の明暗にした一部']] as const) {
		const dark = (theme === 'dark') === (id === 'page');

		test.describe(`ページは${theme}、${name}`, () => {
			const open = async (page: Page, path: string) => {
				await page.emulateMedia({ reducedMotion: 'reduce' });
				await page.goto(`${path}?theme=${theme}`);
				const zone = page.getByTestId(id);
				await expect(zone.getByTestId('buttons')).toBeVisible();
				expect(await token(zone, 'background')).toBe(await token(zone, dark ? 'slate-100' : 'slate-20'));
				return zone;
			};

			test('Svelte版の部品の色がFuchizelの値と一致し、アクセシビリティの違反がない', async ({ page }) => {
				const zone = await open(page, '/');
				const button = (text: string) => zone.getByTestId('buttons').getByRole('button', { name: text });
				const input = zone.getByLabel('作品名', { exact: true });
				const rows = zone.locator('.bx--data-table tbody tr');
				await expect_colors(zone, [
					[button('保存する'), 'background-color', 'button-primary'],
					[button('保存する'), 'color', 'text-on-color'],
					[button('休憩する'), 'background-color', 'text-secondary'],
					[button('休憩する'), 'color', 'text-on-color'],
					[button('書き出す'), 'border-top-color', 'text-primary'],
					[button('取り消す'), 'color', 'link-primary'],
					[button('削除する'), 'background-color', 'support-error'],
					[button('使えない'), 'background-color', 'layer-02'],
					[input, 'background-color', 'layer-02'],
					[input, 'color', 'text-primary'],
					[input, 'border-bottom-color', 'border-strong'],
					[zone.locator('.bx--data-table th').nth(1), 'background-color', 'layer-02'],
					[rows.nth(0).locator('td').nth(1), 'background-color', 'layer-01'],
					[rows.nth(1).locator('td').nth(1), 'background-color', 'selected'],
					[rows.nth(1).locator('td').nth(1), 'color', 'on-selected']
				]);
				await expect_no_foreign_colors(zone);
				await expect_accessible(page);
			});

			test('Dropdownの開いた一覧', async ({ page }) => {
				const zone = await open(page, '/');
				await zone.getByRole('combobox', { name: '種類' }).click();
				const selected = zone.locator('.bx--list-box__menu-item--active');
				await expect_colors(zone, [
					[zone.locator('.bx--list-box__menu'), 'background-color', 'layer-01'],
					[selected, 'background-color', 'selected'],
					[selected, 'color', 'on-selected']
				]);
				await expect_no_foreign_colors(zone);
				await expect_accessible(page);
			});

			test('DatePickerの開いたカレンダー', async ({ page }) => {
				const zone = await open(page, '/');
				await zone.getByLabel('終了日').click();
				const calendar = zone.locator('.bx--date-picker__calendar--open');
				await expect_colors(zone, [
					[calendar, 'background-color', 'layer-01'],
					[calendar.locator('.bx--date-picker__day--in-range').first(), 'background-color', 'selected'],
					[calendar.locator('.bx--date-picker__day--in-range').first(), 'color', 'on-selected'],
					[calendar.locator('.bx--date-picker__day--range-start'), 'background-color', 'on-selected'],
					[calendar.locator('.bx--date-picker__day--range-end'), 'background-color', 'on-selected'],
					[calendar.locator('.bx--date-picker__day--range-end'), 'color', 'selected']
				]);
				await expect_no_foreign_colors(zone);
				await expect_accessible(page);
			});

			test('開いたModal', async ({ page }) => {
				const zone = await open(page, '/');
				await zone.getByRole('button', { name: '確認を開く' }).click();
				await page.mouse.move(0, 0);
				const dialog = page.getByRole('dialog');
				await expect_colors(zone, [
					[dialog, 'background-color', 'layer-01'],
					[dialog.getByRole('heading', { name: '作品を保存する' }), 'color', 'text-primary'],
					[dialog.getByRole('button', { name: '保存する' }), 'background-color', 'button-primary']
				]);
				await expect_no_foreign_colors(zone);
				await expect_accessible(page);
			});

			test('Web Components版のButtonとDatePicker', async ({ page }) => {
				const zone = await open(page, '/web_components.html');
				const button = (text: string) => zone.getByTestId('buttons').getByRole('button', { name: text });
				await expect_colors(zone, [
					[button('保存する'), 'background-color', 'button-primary'],
					[button('保存する'), 'color', 'text-on-color'],
					[button('休憩する'), 'background-color', 'text-secondary'],
					[button('取り消す'), 'color', 'link-primary'],
					[button('削除する'), 'background-color', 'support-error']
				]);
				const input = zone.getByRole('textbox');
				await expect_colors(zone, [[input, 'background-color', 'layer-02'], [input, 'color', 'text-primary']]);
				await input.click();
				await expect_colors(zone, [[zone.locator('.flatpickr-calendar.open'), 'background-color', 'layer-01']]);
				await expect_no_foreign_colors(zone);
				await expect_accessible(page);
			});
		});
	}
}

test('Carbonの共通の色の変数を、すべて差し替えている', () => {
	// 選択中の要素だけに当てる指定を除き、明暗ごとに決め直す先頭の指定だけを見る
	const theme = /:root:root[^{]*\{([^}]*)\}/.exec(readFileSync('src/css/carbon_theme.css', 'utf8'))![1]!;
	const carbon = readFileSync('node_modules/carbon-components-svelte/css/all.css', 'utf8');
	const defaults = /:root,\.bx--white[^{]*\{([^}]*)\}/.exec(carbon)![1]!;
	const names = [...defaults.matchAll(/(--cds-[\w-]+):\s*(?:#|rgb|hsl)/g)].map((match) => match[1]!);
	expect(names.length).toBeGreaterThan(100);
	// 部品専用の変数と、後ろを覆う半透明の面は、制限としてdocs/design_rules.mdに書く
	const left = /^--cds-(?:tag|status|chat|ai)-|^--cds-overlay$/;
	expect(names.filter((name) => !left.test(name) && !theme.includes(`${name}:`))).toEqual([]);
});
