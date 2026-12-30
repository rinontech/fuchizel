import type { ComponentProps } from 'react';
import { is_same_page } from '../core/current_page.js';
import type { TreeItem } from '../core/types.js';
import { class_names } from './class_names.js';

interface Props extends Omit<ComponentProps<'nav'>, 'children'> {
	/** 3段まで。 */
	items: readonly TreeItem[];
	/** 現在のパス。Next.jsでは `usePathname()` を渡す。 */
	current?: string;
}

export function TreeNav({ items, current, ...rest }: Props) {
	function branch(nodes: readonly TreeItem[], root: boolean) {
		return (
			<ul className={class_names(root && 'fz-tree')}>
				{nodes.map((node) => {
					const selected = is_same_page(node.href, current);
					return (
						<li key={node.href}>
							<a href={node.href} className={class_names(selected && 'is-current')} aria-current={selected ? 'page' : undefined}>
								{node.label}
							</a>
							{!!node.children?.length && branch(node.children, false)}
						</li>
					);
				})}
			</ul>
		);
	}

	return <nav {...rest}>{branch(items, true)}</nav>;
}
