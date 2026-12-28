/** ページの明暗を決める。`?theme=dark`で指定でき、なければOSの設定に合わせる。 */
export type Theme = 'light' | 'dark';

export const opposite = (theme: Theme): Theme => (theme === 'dark' ? 'light' : 'dark');

export function initial_theme(): Theme {
	const requested = new URLSearchParams(location.search).get('theme');
	if (requested === 'light' || requested === 'dark') return requested;
	return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
