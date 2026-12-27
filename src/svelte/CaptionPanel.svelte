<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import Outline from './Outline.svelte';
	import OutlineSection from './OutlineSection.svelte';
	import TitleBlock from './TitleBlock.svelte';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
		title: string;
		/** 原題か英題。 */
		subtitle?: string;
		/** 年、種類、長さや寸法。 */
		details: readonly string[];
		firstHeading?: 1 | 2 | 3 | 4;
	}

	let { title, subtitle, details, firstHeading = 2, class: extra, children, ...rest }: Props = $props();
</script>

<div {...rest} class={['fz-frame fz-caption-panel', extra]}>
	<Outline {firstHeading}>
		<OutlineSection {title}>
			{#if subtitle}
				<OutlineSection title={subtitle}><div class="fz-indent">{@render children?.()}</div></OutlineSection>
			{:else}
				<div class="fz-indent">{@render children?.()}</div>
			{/if}
		</OutlineSection>
	</Outline>
	<TitleBlock items={details} full />
</div>
