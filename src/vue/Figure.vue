<script setup lang="ts">
import Frame from './Frame.vue';
import type { FigureProps } from './props.js';

defineOptions({ inheritAttrs: false });
const { label, width, height, titleBlock } = defineProps<FigureProps>();
// SVGの中身。`fz-object`、`fz-stroke`、`fz-center`などのクラスで描く
defineSlots<{ default(): unknown }>();
</script>

<template>
	<Frame :title-block="titleBlock" :class="['fz-figure', $attrs.class]">
		<svg :viewBox="`0 0 ${width} ${height}`" :width="width" :height="height" role="img" :aria-label="label"><slot /></svg>
	</Frame>
</template>
