'use client';

import { useContext } from 'react';
import type { ComponentProps } from 'react';
import core from '../core/core.json' with { type: 'json' };
import { outline_level } from '../core/outline.js';
import { class_names } from './class_names.js';
import { OutlineContext } from './outline_context.js';

interface Props extends Omit<ComponentProps<'div'>, 'title'> {
	title: string;
}

export function OutlineSection({ title, className, children, ...rest }: Props) {
	const parent = useContext(OutlineContext);
	if (!parent) throw new Error(core.errors.outline_missing);
	const { first_heading } = parent;
	const depth = parent.depth + 1;
	const level = outline_level(depth, first_heading);
	// 1〜4から始まって3段までなので、h6を超えない
	const Heading = `h${level.heading}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
	return (
		<div {...rest} className={class_names(level.section_class, className)}>
			<Heading className={level.heading_class}>{title}</Heading>
			<OutlineContext value={{ depth, first_heading }}>{children}</OutlineContext>
		</div>
	);
}
