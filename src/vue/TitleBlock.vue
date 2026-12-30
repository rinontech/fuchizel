<script setup lang="ts">
import type { TitleBlockProps } from './props.js';

defineProps<TitleBlockProps>();
</script>

<template>
	<div :class="['fz-title-block', full && 'is-full']">
		<span v-for="(item, index) in items" :key="index">{{ item }}</span>
	</div>
</template>
