<script setup lang="ts">
// `TreeNav`の中だけで使う。下の階層は、自分自身で描く
import { is_same_page } from '../core/current_page.js';
import { class_attr } from './class_attr.js';
import type { TreeBranchProps } from './props.js';

const { nodes, current, root = false } = defineProps<TreeBranchProps>();
</script>

<template>
	<ul v-bind="class_attr(root && 'fz-tree')">
		<li v-for="node in nodes" :key="node.href">
			<a
				:href="node.href"
				v-bind="class_attr(is_same_page(node.href, current) && 'is-current')"
				:aria-current="is_same_page(node.href, current) ? 'page' : undefined"
			>{{ node.label }}</a>
			<TreeBranch v-if="node.children?.length" :nodes="node.children" :current="current" />
		</li>
	</ul>
</template>
