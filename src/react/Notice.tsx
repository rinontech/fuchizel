import type { ComponentProps } from 'react';
import core from '../core/core.json' with { type: 'json' };
import type { NoticeKind } from '../core/types.js';
import { class_names } from './class_names.js';

interface Props extends Omit<ComponentProps<'div'>, 'title'> {
	kind?: NoticeKind;
	/** 何が起きたか。次にすることは子要素に書く。 */
	title: string;
}

export function Notice({ kind = 'info', title, className, children, ...rest }: Props) {
	// `{条件 && …}`が外れたときの`false`は、中身がないものとして扱う
	const has_body = children != null && typeof children !== 'boolean';
	return (
		<div role="status" {...rest} className={class_names('fz-notice', kind !== 'info' && `is-${kind}`, className)}>
			<svg viewBox="0 0 48 48" aria-hidden="true">
				<path d={core.notice_symbols[kind]} fill="none" stroke="currentColor" strokeWidth="3" />
			</svg>
			<div>
				<strong>{title}</strong>
				{has_body && (
					<>
						<br />
						{children}
					</>
				)}
			</div>
		</div>
	);
}
