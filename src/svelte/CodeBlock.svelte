<script lang="ts">
	import type { CodePart, CodeTokenKind } from './types.js';

	interface Props {
		/** 文字列、または色分けした部分の並び。 */
		code: string | readonly CodePart[];
		/** 読み上げに使う名前。 */
		label: string;
		class?: string;
	}

	const classes: Record<CodeTokenKind, string> = {
		keyword: 'k',
		function: 'f',
		type: 't',
		string: 's',
		comment: 'c'
	};

	let { code, label, class: extra }: Props = $props();
	const parts = $derived(typeof code === 'string' ? [code] : code);
</script>

<!-- 長い行を横に送れるよう、キーボードでも選べるようにする -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class={['fz-frame', extra]}><pre class="fz-code" role="region" aria-label={label} tabindex="0"><code style="font:inherit">{#each parts as part, index (index)}{#if typeof part === 'string'}{part}{:else}<span class={classes[part[1]]}>{part[0]}</span>{/if}{/each}</code></pre></div>
