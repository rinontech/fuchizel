<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { FigureColor } from '../core/types.js';

	interface Props {
		label: string;
		/** アプリは緑、音楽はピンクベージュ、文書はブルーグレー。 */
		color?: FigureColor;
		size?: number;
		/** 枠線を外して色面を端まで伸ばす。OSが角を丸める環境で使う。 */
		bleed?: boolean;
		/** 160×160の座標で描く。`fz-icon-object`と`fz-icon-line`を使う。 */
		children: Snippet;
	}

	let { label, color = 'green', size = 160, bleed = false, children }: Props = $props();
</script>

<svg class="fz-app-icon" viewBox="0 0 160 160" width={size} height={size} role="img" aria-label={label}>
	{#if bleed}
		<rect width="160" height="160" class={`fz-${color}`} />
	{:else}
		<rect x="1.5" y="1.5" width="157" height="157" class={`fz-${color} fz-icon-frame`} />
	{/if}
	{@render children()}
</svg>
