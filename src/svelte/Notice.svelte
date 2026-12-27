<script lang="ts" module>
	export type NoticeKind = 'info' | 'success' | 'warning' | 'error';

	const symbols: Record<NoticeKind, string> = {
		info: 'M24 20v17M24 11v4',
		success: 'M12 25l8 8 16-18',
		warning: 'M24 11v17M24 32v4',
		error: 'M14 14l20 20M34 14L14 34'
	};
</script>

<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
		kind?: NoticeKind;
		/** 何が起きたか。次にすることは子要素に書く。 */
		title: string;
	}

	let { kind = 'info', title, class: extra, children, ...rest }: Props = $props();
</script>

<div role="status" {...rest} class={['fz-notice', kind !== 'info' && `is-${kind}`, extra]}>
	<svg viewBox="0 0 48 48" aria-hidden="true"><path d={symbols[kind]} fill="none" stroke="currentColor" stroke-width="3" /></svg>
	<div><strong>{title}</strong>{#if children}<br />{@render children()}{/if}</div>
</div>
