<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { current_state } from '../core/current_page.js';
	import type { NavItem } from '../core/types.js';

	interface Props extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
		brand: string;
		/** 5つまで。 */
		items: readonly NavItem[];
		/** 現在のパス。SvelteKitでは `page.url.pathname` を渡す。 */
		current?: string;
	}

	let { brand, items, current, class: extra, ...rest }: Props = $props();
</script>

<nav {...rest} class={['fz-header', extra]}>
	<strong>{brand}</strong>
	{#each items as item (item.href)}
		<a href={item.href} class={[current_state(item.href, current) && 'is-current']} aria-current={current_state(item.href, current)}>{item.label}</a>
	{/each}
</nav>
