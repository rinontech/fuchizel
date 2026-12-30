<script setup lang="ts">
import type { TreeNavProps } from './props.js';
import TreeBranch from './TreeBranch.vue';

const { items, current } = defineProps<TreeNavProps>();
</script>

<template>
	<nav><TreeBranch :nodes="items" :current="current" root /></nav>
</template>
