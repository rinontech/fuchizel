<script setup lang="ts">
import { provide } from 'vue';
import { outline_key } from './outline_context.js';
import type { OutlineProps } from './props.js';

const props = defineProps<OutlineProps>();

// 後から`firstHeading`が変わっても追うように、読むたびに取り出す
provide(outline_key, {
	depth: 0,
	get first_heading() {
		return props.firstHeading ?? 1;
	}
});
</script>

<template>
	<div class="fz-outline"><slot /></div>
</template>
