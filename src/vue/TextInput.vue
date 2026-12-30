<script setup lang="ts">
import { useAttrs, useId } from 'vue';
import { class_attr } from './class_attr.js';
import type { TextInputProps } from './props.js';

defineOptions({ inheritAttrs: false });
const { label, error } = defineProps<TextInputProps>();
const model = defineModel<string>({ default: '' });

const attrs = useAttrs();
const error_id = `${useId()}-error`;

// `useAttrs()`は反応する値ではないので、`computed`にせず、描くたびに読む
function input_attrs(): Record<string, unknown> {
	const { class: _, ...rest } = attrs;
	return rest;
}

function described_by(): string | undefined {
	return [attrs['aria-describedby'], error && error_id].filter(Boolean).join(' ') || undefined;
}
</script>

<template>
	<div v-bind="class_attr(attrs.class)">
		<label class="fz-field">
			{{ label }}
			<input
				type="text"
				v-bind="input_attrs()"
				class="fz-input"
				v-model="model"
				:aria-invalid="error ? 'true' : undefined"
				:aria-describedby="described_by()"
			/>
		</label>
		<p v-if="error" class="fz-field-error" :id="error_id">{{ error }}</p>
	</div>
</template>
