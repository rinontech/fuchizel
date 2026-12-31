/**
 * ページの`<style>`が`class`に当たるように、Astroが付ける範囲の印だけを取り出す。
 * `class`だけを受け取る部品は、これを`class`と同じ要素に付ける。
 */
export function scope_marks(props: object): Record<string, unknown> {
	return Object.fromEntries(Object.entries(props).filter(([name]) => name.startsWith('data-astro-cid-')));
}
