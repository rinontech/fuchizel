<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { get_outline, set_outline } from './outline_context.js';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
		title: string;
	}

	let { title, class: extra, children, ...rest }: Props = $props();

	const parent = get_outline();
	const depth = parent.depth + 1;
	if (depth > 3) {
		throw new Error('OutlineSection: 階層は3段までです。4段目が要るときは、節を分けてください。');
	}
	set_outline({
		depth,
		get first_heading() {
			return parent.first_heading;
		}
	});
</script>

<div {...rest} class={[depth > 1 && 'fz-indent', extra]}>
	<svelte:element this={`h${parent.first_heading + depth - 1}`} class={`fz-heading-${depth}`}>{title}</svelte:element>
	{@render children?.()}
</div>
