// ビルドのときに、各ページのHTMLを書き出す（vite.config.ts）。
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import type { PageName } from '../samples.js';
import Page from './Page.vue';

export function render(page: PageName): Promise<string> {
	return renderToString(createSSRApp(Page, { page }));
}
