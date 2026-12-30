<script lang="ts">
	import { TextInput } from '../../../src/svelte/index.js';
	import { input_error } from '../samples.js';
	import type { ComponentProps } from '../samples.js';

	let { value: initial, error, ...rest }: ComponentProps['TextInput'] = $props();

	// 書き換えるまでは、見本の値を見せる
	let edited = $state<string>();
	const value = $derived(edited ?? initial ?? '');
</script>

<TextInput {...rest} bind:value={() => value, (next) => (edited = next)} error={input_error(value, error)} />
