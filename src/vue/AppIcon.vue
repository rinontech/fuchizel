<script setup lang="ts">
import type { AppIconProps } from './props.js';

defineOptions({ inheritAttrs: false });
const { label, color = 'green', size = 160, bleed = false } = defineProps<AppIconProps>();
// 中身は160×160の座標で描く。`fz-icon-object`と`fz-icon-line`を使う
defineSlots<{ default(): unknown }>();
</script>

<template>
	<svg class="fz-app-icon" viewBox="0 0 160 160" :width="size" :height="size" role="img" :aria-label="label">
		<rect v-if="bleed" width="160" height="160" :class="`fz-${color}`" />
		<rect v-else x="1.5" y="1.5" width="157" height="157" :class="`fz-${color} fz-icon-frame`" />
		<slot />
	</svg>
</template>
