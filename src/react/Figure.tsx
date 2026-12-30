import type { ReactNode, Ref } from 'react';
import { class_names } from './class_names.js';
import { Frame } from './Frame.js';

interface Props {
	/** 図の内容を言葉で書いたもの。 */
	label: string;
	width: number;
	height: number;
	titleBlock?: readonly string[];
	/** SVGの中身。`fz-object`、`fz-stroke`、`fz-center`などのクラスで描く。 */
	children: ReactNode;
	className?: string;
	ref?: Ref<HTMLDivElement>;
}

export function Figure({ label, width, height, titleBlock, children, className, ref }: Props) {
	return (
		<Frame ref={ref} titleBlock={titleBlock} className={class_names('fz-figure', className)}>
			<svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={label}>
				{children}
			</svg>
		</Frame>
	);
}
