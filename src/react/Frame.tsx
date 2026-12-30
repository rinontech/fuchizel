import type { ComponentProps } from 'react';
import { class_names } from './class_names.js';
import { TitleBlock } from './TitleBlock.js';

interface Props extends ComponentProps<'div'> {
	/** 右下の角に付ける表題欄。 */
	titleBlock?: readonly string[];
	padded?: boolean;
	/** ほかの面に重なる面だけに使う。 */
	shadow?: boolean;
}

export function Frame({ titleBlock, padded = false, shadow = false, className, children, ...rest }: Props) {
	return (
		<div {...rest} className={class_names('fz-frame', padded && 'is-padded', shadow && 'fz-shadow', className)}>
			{children}
			{titleBlock && <TitleBlock items={titleBlock} />}
		</div>
	);
}
