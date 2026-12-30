<script setup lang="ts">
import core from '../core/core.json' with { type: 'json' };
import type { NoticeProps } from './props.js';

const { kind = 'info', title } = defineProps<NoticeProps>();
</script>

<template>
	<div role="status" :class="['fz-notice', kind !== 'info' && `is-${kind}`]">
		<svg viewBox="0 0 48 48" aria-hidden="true"><path :d="core.notice_symbols[kind]" fill="none" stroke="currentColor" stroke-width="3" /></svg>
		<div>
			<strong>{{ title }}</strong>
			<template v-if="$slots.default"><br /><slot /></template>
		</div>
	</div>
</template>
