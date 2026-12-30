import type { ComponentProps } from 'react';
import { class_names } from './class_names.js';
import { Outline } from './Outline.js';
import { OutlineSection } from './OutlineSection.js';
import { TitleBlock } from './TitleBlock.js';

interface Props extends Omit<ComponentProps<'div'>, 'title'> {
	title: string;
	/** 原題か英題。 */
	subtitle?: string;
	/** 年、種類、長さや寸法。 */
	details: readonly string[];
	firstHeading?: 1 | 2 | 3 | 4;
}

export function CaptionPanel({ title, subtitle, details, firstHeading = 2, className, children, ...rest }: Props) {
	const body = <div className="fz-indent">{children}</div>;
	return (
		<div {...rest} className={class_names('fz-frame fz-caption-panel', className)}>
			<Outline firstHeading={firstHeading}>
				<OutlineSection title={title}>{subtitle ? <OutlineSection title={subtitle}>{body}</OutlineSection> : body}</OutlineSection>
			</Outline>
			<TitleBlock items={details} full />
		</div>
	);
}
