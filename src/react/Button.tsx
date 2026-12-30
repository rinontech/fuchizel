import type { ComponentProps } from 'react';
import { class_names } from './class_names.js';

interface Common {
	/** 主な操作。1画面に1つを目安にする。 */
	primary?: boolean;
}
type ButtonProps = Common & ComponentProps<'button'> & { href?: undefined };
type LinkProps = Common & ComponentProps<'a'> & { href: string };

export function Button({ primary = false, className, ...rest }: ButtonProps | LinkProps) {
	const names = class_names('fz-button', primary && 'is-primary', className);
	return rest.href !== undefined ? <a {...rest} className={names} /> : <button type="button" {...rest} className={names} />;
}
