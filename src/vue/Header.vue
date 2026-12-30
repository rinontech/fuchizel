<script setup lang="ts">
import { current_state } from '../core/current_page.js';
import { class_attr } from './class_attr.js';
import type { HeaderProps } from './props.js';

const { brand, items, current } = defineProps<HeaderProps>();
</script>

<template>
	<nav class="fz-header">
		<strong>{{ brand }}</strong>
		<a
			v-for="item in items"
			:key="item.href"
			:href="item.href"
			v-bind="class_attr(current_state(item.href, current) && 'is-current')"
			:aria-current="current_state(item.href, current)"
		>{{ item.label }}</a>
	</nav>
</template>
