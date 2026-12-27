<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import TitleBlock from './TitleBlock.svelte';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		/** 右下の角に付ける表題欄。 */
		titleBlock?: readonly string[];
		padded?: boolean;
		/** ほかの面に重なる面だけに使う。 */
		shadow?: boolean;
	}

	let { titleBlock, padded = false, shadow = false, class: extra, children, ...rest }: Props = $props();
</script>

<div {...rest} class={['fz-frame', padded && 'is-padded', shadow && 'fz-shadow', extra]}>
	{@render children?.()}
	{#if titleBlock}<TitleBlock items={titleBlock} />{/if}
</div>
