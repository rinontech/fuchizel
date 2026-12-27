/** 現在地の示し方を決める。同じページは page、その下の階層にいるときは true。 */
export function current_state(href: string, current: string | undefined): 'page' | 'true' | undefined {
	if (current === undefined) return undefined;
	const target = trim_slash(href);
	const here = trim_slash(current);
	if (target === here) return 'page';
	if (target !== '' && here.startsWith(`${target}/`)) return 'true';
	return undefined;
}

function trim_slash(path: string): string {
	return path.replace(/\/+$/, '');
}
