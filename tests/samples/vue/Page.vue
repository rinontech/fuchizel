<script setup lang="ts">
import { onMounted } from 'vue';
import { class_attr } from '../../../src/vue/class_attr.js';
import { pages } from '../samples.js';
import type { PageName } from '../samples.js';
import { Contents } from './content.js';

const { page } = defineProps<{ page: PageName }>();

// 引き継ぎが終わったことを、検査に知らせる
onMounted(() => {
	document.documentElement.dataset.hydrated = 'true';
});
</script>

<template>
	<main>
		<h1>Vue</h1>
		<section v-for="{ heading, layout, samples } in pages[page]" :key="heading">
			<h2>{{ heading }}</h2>
			<div v-bind="class_attr(layout)">
				<div v-for="{ name, content, narrow } in samples" :key="name" :data-sample="name" v-bind="class_attr(narrow && 'narrow')">
					<Contents :content="content" />
				</div>
			</div>
		</section>
	</main>
</template>
