<script setup lang="ts">
import { computed, inject, provide } from 'vue';
import core from '../core/core.json' with { type: 'json' };
import { outline_level } from '../core/outline.js';
import { class_attr } from './class_attr.js';
import { outline_key } from './outline_context.js';
import type { OutlineSectionProps } from './props.js';

const { title } = defineProps<OutlineSectionProps>();

const parent = inject(outline_key, null);
if (!parent) throw new Error(core.errors.outline_missing);
const depth = parent.depth + 1;
const level = computed(() => outline_level(depth, parent.first_heading));
provide(outline_key, {
	depth,
	get first_heading() {
		return parent.first_heading;
	}
});
</script>

<template>
	<div v-bind="class_attr(level.section_class)">
		<component :is="`h${level.heading}`" :class="level.heading_class">{{ title }}</component>
		<slot />
	</div>
</template>
