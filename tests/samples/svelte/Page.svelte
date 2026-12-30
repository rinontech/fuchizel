<script lang="ts">
	import { pages } from '../samples.js';
	import type { PageName } from '../samples.js';
	import Content from './Content.svelte';

	let { page }: { page: PageName } = $props();
</script>

<main>
	<h1>Svelte</h1>
	{#each pages[page] as { heading, layout, samples } (heading)}
		<section>
			<h2>{heading}</h2>
			<div class={layout}>
				{#each samples as { name, content, narrow } (name)}
					<div data-sample={name} class={[narrow && 'narrow']}><Content {content} /></div>
				{/each}
			</div>
		</section>
	{/each}
</main>
