<script setup lang="ts">
import type { ButtonProps } from './props.js';

const { primary = false, href } = defineProps<ButtonProps>();
</script>

<template>
	<a v-if="href !== undefined" :href="href" :class="['fz-button', primary && 'is-primary']"><slot /></a>
	<button v-else type="button" :class="['fz-button', primary && 'is-primary']"><slot /></button>
</template>
