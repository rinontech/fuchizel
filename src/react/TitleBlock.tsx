import type { ComponentProps } from 'react';
import { class_names } from './class_names.js';

interface Props extends Omit<ComponentProps<'div'>, 'children'> {
	/** 欄に入れる短い情報。2〜4個。 */
	items: readonly string[];
	/** 面の下端いっぱいに広げる。 */
	full?: boolean;
}

export function TitleBlock({ items, full = false, className, ...rest }: Props) {
	return (
		<div {...rest} className={class_names('fz-title-block', full && 'is-full', className)}>
			{items.map((item, index) => (
				<span key={index}>{item}</span>
			))}
		</div>
	);
}
