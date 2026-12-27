<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { set_outline } from './outline_context.js';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		/** 階層1に使う見出し要素。ページにh1が別にあるときは2にする。見た目は変わらない。 */
		firstHeading?: 1 | 2 | 3 | 4;
	}

	let { firstHeading = 1, class: extra, children, ...rest }: Props = $props();

	set_outline({
		depth: 0,
		get first_heading() {
			return firstHeading;
		}
	});
</script>

<div {...rest} class={['fz-outline', extra]}>
	{@render children?.()}
</div>
