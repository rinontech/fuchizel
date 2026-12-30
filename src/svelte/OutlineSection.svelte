<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { outline_level } from '../core/outline.js';
	import { get_outline, set_outline } from './outline_context.js';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
		title: string;
	}

	let { title, class: extra, children, ...rest }: Props = $props();

	const parent = get_outline();
	const depth = parent.depth + 1;
	const level = $derived(outline_level(depth, parent.first_heading));
	set_outline({
		depth,
		get first_heading() {
			return parent.first_heading;
		}
	});
</script>

<div {...rest} class={[level.section_class, extra]}>
	<svelte:element this={`h${level.heading}`} class={level.heading_class}>{title}</svelte:element>
	{@render children?.()}
</div>
