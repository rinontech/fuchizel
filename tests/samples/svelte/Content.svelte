<script lang="ts">
	import type { Component } from 'svelte';
	import * as components from '../../../src/svelte/index.js';
	import type { Column } from '../../../src/svelte/index.js';
	import type { Content, Row } from '../samples.js';
	import Self from './Content.svelte';
	import TextInputSample from './TextInputSample.svelte';

	/** `svg`は、SVGの中を描くときに付ける。 */
	let { content, svg = false }: { content: readonly Content[]; svg?: boolean } = $props();

	// 部品とpropsの組み合わせは、samples.tsの型で確かめてある
	const by_name = components as unknown as Record<string, Component<Record<string, unknown>>>;
</script>

{#each content as node, index (index)}
	{#if typeof node === 'string'}
		{node}
	{:else if 'tag' in node}
		<svelte:element this={node.tag} xmlns={svg ? 'http://www.w3.org/2000/svg' : undefined} {...node.attributes}>
			{#if node.children?.length}<Self content={node.children} {svg} />{/if}
		</svelte:element>
	{:else if node.component === 'TextInput'}
		<TextInputSample {...node.props} />
	{:else if node.component === 'DataTable'}
		{const { rowKey, cell: replace, ...props } = $derived(node.props)}
		{#snippet cell(row: Row, column: Column<Row>)}<Self content={[replace!(row, column)]} />{/snippet}
		<components.DataTable {...props} rowKey={(row) => row[rowKey]!} cell={replace && cell} />
	{:else}
		{const Named = $derived(by_name[node.component]!)}
		{#if node.children}
			<Named {...node.props}><Self content={node.children} svg={node.component === 'Figure' || node.component === 'AppIcon'} /></Named>
		{:else}
			<Named {...node.props} />
		{/if}
	{/if}
{/each}
