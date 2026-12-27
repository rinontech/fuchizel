<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
		/** 欄に入れる短い情報。2〜4個。 */
		items: readonly string[];
		/** 面の下端いっぱいに広げる。 */
		full?: boolean;
	}

	let { items, full = false, class: extra, ...rest }: Props = $props();
</script>

<div {...rest} class={['fz-title-block', full && 'is-full', extra]}>
	{#each items as item, index (index)}<span>{item}</span>{/each}
</div>
