<script setup lang="ts">
import { computed, ref } from 'vue';
import { TextInput } from '../../../src/vue/index.js';
import { input_error } from '../samples.js';

defineOptions({ inheritAttrs: false });
const props = defineProps<{ label: string; value?: string; error?: string }>();

// 書き換えるまでは、見本の値を見せる
const edited = ref<string>();
const value = computed({
	get: () => edited.value ?? props.value ?? '',
	set: (next: string) => (edited.value = next)
});
</script>

<template>
	<TextInput v-bind="$attrs" v-model="value" :label="label" :error="input_error(value, error)" />
</template>
