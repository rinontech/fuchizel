<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { is_same_page } from '../core/current_page.js';
	import type { TreeItem } from '../core/types.js';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
		/** 3段まで。 */
		items: readonly TreeItem[];
		/** 現在のパス。SvelteKitでは `page.url.pathname` を渡す。 */
		current?: string;
	}

	let { items, current, ...rest }: Props = $props();
</script>

{#snippet branch(nodes: readonly TreeItem[], root: boolean)}
	<ul class={[root && 'fz-tree']}>
		{#each nodes as node (node.href)}
			<li>
				<a href={node.href} class={[is_same_page(node.href, current) && 'is-current']} aria-current={is_same_page(node.href, current) ? 'page' : undefined}>{node.label}</a>
				{#if node.children?.length}{@render branch(node.children, false)}{/if}
			</li>
		{/each}
	</ul>
{/snippet}

<nav {...rest}>{@render branch(items, true)}</nav>
