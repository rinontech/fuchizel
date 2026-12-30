/** `Header`の現在地。同じページは page、その下の階層にいるときは true。 */
export function current_state(href: string, current: string | undefined): 'page' | 'true' | undefined {
	if (current === undefined) return undefined;
	if (is_same_page(href, current)) return 'page';
	const target = trim_slash(href);
	if (target !== '' && trim_slash(current).startsWith(`${target}/`)) return 'true';
	return undefined;
}

/** `TreeNav`の現在地。末尾の`/`の違いは無視する。 */
export function is_same_page(href: string, current: string | undefined): boolean {
	return current !== undefined && trim_slash(href) === trim_slash(current);
}

function trim_slash(path: string): string {
	return path.replace(/\/+$/, '');
}
