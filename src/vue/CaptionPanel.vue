<script setup lang="ts">
import Outline from './Outline.vue';
import OutlineSection from './OutlineSection.vue';
import type { CaptionPanelProps } from './props.js';
import TitleBlock from './TitleBlock.vue';

const { title, subtitle, details, firstHeading = 2 } = defineProps<CaptionPanelProps>();
</script>

<template>
	<div class="fz-frame fz-caption-panel">
		<Outline :first-heading="firstHeading">
			<OutlineSection :title="title">
				<OutlineSection v-if="subtitle" :title="subtitle"><div class="fz-indent"><slot /></div></OutlineSection>
				<div v-else class="fz-indent"><slot /></div>
			</OutlineSection>
		</Outline>
		<TitleBlock :items="details" full />
	</div>
</template>
