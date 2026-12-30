import type { Ref } from 'react';
import core from '../core/core.json' with { type: 'json' };
import type { CodePart } from '../core/types.js';
import { class_names } from './class_names.js';

interface Props {
	/** 文字列、または色分けした部分の並び。 */
	code: string | readonly CodePart[];
	/** 読み上げに使う名前。 */
	label: string;
	className?: string;
	ref?: Ref<HTMLDivElement>;
}

export function CodeBlock({ code, label, className, ref }: Props) {
	const parts = typeof code === 'string' ? [code] : code;
	return (
		<div ref={ref} className={class_names('fz-frame', className)}>
			{/* 長い行を横に送れるよう、キーボードでも選べるようにする */}
			<pre className="fz-code" role="region" aria-label={label} tabIndex={0}>
				<code style={{ font: 'inherit' }}>
					{parts.map((part, index) =>
						typeof part === 'string' ? (
							part
						) : (
							<span key={index} className={core.code_classes[part[1]]}>
								{part[0]}
							</span>
						)
					)}
				</code>
			</pre>
		</div>
	);
}
