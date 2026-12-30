// サーバーで書き出したHTMLを、ブラウザーで引き継ぐ。食い違いは警告かエラーになり、検査が失敗する。
import { createSSRApp } from 'vue';
import '../samples.css';
import type { PageName } from '../samples.js';
import Page from './Page.vue';

createSSRApp(Page, { page: document.documentElement.dataset.page as PageName }).mount('#app');
