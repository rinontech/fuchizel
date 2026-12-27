<script lang="ts">
	import type { Snippet } from 'svelte';
	import Frame from './Frame.svelte';

	interface Props {
		/** 図の内容を言葉で書いたもの。 */
		label: string;
		width: number;
		height: number;
		titleBlock?: readonly string[];
		/** SVGの中身。`fz-object`、`fz-stroke`、`fz-center`などのクラスで描く。 */
		children: Snippet;
		class?: string;
	}

	let { label, width, height, titleBlock, children, class: extra }: Props = $props();
</script>

<Frame {titleBlock} class={['fz-figure', extra]}>
	<svg viewBox="0 0 {width} {height}" {width} {height} role="img" aria-label={label}>{@render children()}</svg>
</Frame>
