<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLInputAttributes, 'value'> {
		label: string;
		value?: string;
		/** 直し方を書いた1文。渡すとエラーの表示になる。 */
		error?: string;
	}

	let { label, value = $bindable(''), error, class: extra, ...rest }: Props = $props();

	const id = $props.id();
	const error_id = `${id}-error`;
	const described_by = $derived(
		[rest['aria-describedby'], error && error_id].filter(Boolean).join(' ') || undefined
	);
</script>

<div class={extra}>
	<label class="fz-field">
		{label}
		<input
			type="text"
			{...rest}
			class="fz-input"
			bind:value
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={described_by}
		/>
	</label>
	{#if error}<p class="fz-field-error" id={error_id}>{error}</p>{/if}
</div>
