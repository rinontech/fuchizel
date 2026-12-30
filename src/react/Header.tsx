import type { ComponentProps } from 'react';
import { current_state } from '../core/current_page.js';
import type { NavItem } from '../core/types.js';
import { class_names } from './class_names.js';

interface Props extends Omit<ComponentProps<'nav'>, 'children'> {
	brand: string;
	/** 5つまで。 */
	items: readonly NavItem[];
	/** 現在のパス。Next.jsでは `usePathname()` を渡す。 */
	current?: string;
}

export function Header({ brand, items, current, className, ...rest }: Props) {
	return (
		<nav {...rest} className={class_names('fz-header', className)}>
			<strong>{brand}</strong>
			{items.map((item) => {
				const state = current_state(item.href, current);
				return (
					<a key={item.href} href={item.href} className={class_names(state !== undefined && 'is-current')} aria-current={state}>
						{item.label}
					</a>
				);
			})}
		</nav>
	);
}
