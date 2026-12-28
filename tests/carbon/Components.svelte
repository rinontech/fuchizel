<script lang="ts">
	import { Button } from '../../src/svelte/index.js';
	import Samples from './Samples.svelte';
	import { initial_theme, opposite } from './theme.js';

	let theme = $state(initial_theme());
	$effect(() => {
		document.documentElement.dataset.theme = theme;
	});
</script>

<main>
	<h1 class="heading-01">Carbonの確認（carbon-components-svelte）</h1>
	<p class="body">左がFuchizelの部品、右がCarbonの部品。下の枠の中は、ページと逆の明暗にしている。</p>
	<Button onclick={() => (theme = opposite(theme))}>明暗を切り替える</Button>

	<section data-testid="page"><Samples name="ページの明暗" /></section>
	<section data-testid="partial" data-theme={opposite(theme)}><Samples name="一部だけ逆の明暗" /></section>
</main>

<style>
	main {
		display: grid;
		gap: var(--spacing-06);
		max-width: 1200px;
		margin: 0 auto;
		padding: var(--spacing-06) var(--spacing-05);
		justify-items: start;
	}
	section {
		box-sizing: border-box;
		width: 100%;
		padding: var(--spacing-06);
		border: var(--line-frame) solid var(--border-strong);
		background: var(--background);
		color: var(--text-primary);
	}
</style>
