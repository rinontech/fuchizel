<script lang="ts">
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	interface Common {
		/** 主な操作。1画面に1つを目安にする。 */
		primary?: boolean;
	}
	type ButtonProps = Common & HTMLButtonAttributes & { href?: undefined };
	type LinkProps = Common & HTMLAnchorAttributes & { href: string };

	let { primary = false, class: extra, children, ...rest }: ButtonProps | LinkProps = $props();
</script>

{#if rest.href !== undefined}
	<a {...rest} class={['fz-button', primary && 'is-primary', extra]}>{@render children?.()}</a>
{:else}
	<button type="button" {...rest as HTMLButtonAttributes} class={['fz-button', primary && 'is-primary', extra]}>{@render children?.()}</button>
{/if}
