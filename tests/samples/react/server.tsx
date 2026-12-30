// ビルドのときに、各ページのHTMLを書き出す（vite.config.ts）。
import { renderToString } from 'react-dom/server';
import type { PageName } from '../samples.js';
import { Page } from './Page.js';

export function render(page: PageName): string {
	return renderToString(<Page page={page} />);
}
