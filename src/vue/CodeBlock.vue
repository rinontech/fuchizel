<script setup lang="ts">
import core from '../core/core.json' with { type: 'json' };
import type { CodeBlockProps } from './props.js';

defineOptions({ inheritAttrs: false });
const { code, label } = defineProps<CodeBlockProps>();
</script>

<!-- 長い行を横に送れるよう、キーボードでも選べるようにする。`<pre>`の中は、空白もそのまま出るので詰めて書く -->
<template>
	<div :class="['fz-frame', $attrs.class]"><pre class="fz-code" role="region" :aria-label="label" tabindex="0"><code style="font:inherit"><template v-for="(part, index) in typeof code === 'string' ? [code] : code" :key="index"><template v-if="typeof part === 'string'">{{ part }}</template><span v-else :class="core.code_classes[part[1]]">{{ part[0] }}</span></template></code></pre></div>
</template>
