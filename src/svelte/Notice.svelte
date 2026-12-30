<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import core from '../core/core.json' with { type: 'json' };
	import type { NoticeKind } from '../core/types.js';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
		kind?: NoticeKind;
		/** 何が起きたか。次にすることは子要素に書く。 */
		title: string;
	}

	let { kind = 'info', title, class: extra, children, ...rest }: Props = $props();
</script>

<div role="status" {...rest} class={['fz-notice', kind !== 'info' && `is-${kind}`, extra]}>
	<svg viewBox="0 0 48 48" aria-hidden="true"><path d={core.notice_symbols[kind]} fill="none" stroke="currentColor" stroke-width="3" /></svg>
	<div><strong>{title}</strong>{#if children}<br />{@render children()}{/if}</div>
</div>
