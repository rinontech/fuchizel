'use client';

import type { ComponentProps } from 'react';
import { class_names } from './class_names.js';
import { OutlineContext } from './outline_context.js';

interface Props extends ComponentProps<'div'> {
	/** 階層1に使う見出し要素。ページにh1が別にあるときは2にする。見た目は変わらない。 */
	firstHeading?: 1 | 2 | 3 | 4;
}

export function Outline({ firstHeading = 1, className, children, ...rest }: Props) {
	return (
		<div {...rest} className={class_names('fz-outline', className)}>
			<OutlineContext value={{ depth: 0, first_heading: firstHeading }}>{children}</OutlineContext>
		</div>
	);
}
