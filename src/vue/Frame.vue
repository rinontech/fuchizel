<script setup lang="ts">
import type { FrameProps } from './props.js';
import TitleBlock from './TitleBlock.vue';

defineProps<FrameProps>();
</script>

<template>
	<div :class="['fz-frame', padded && 'is-padded', shadow && 'fz-shadow']">
		<slot />
		<TitleBlock v-if="titleBlock" :items="titleBlock" />
	</div>
</template>
