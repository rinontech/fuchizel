// ビルドする側と検査する側で、同じ場所を使う。
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const root = fileURLToPath(new URL('../../../', import.meta.url));
/** 作業用のサイト。毎回作り直す。 */
export const site = join(root, 'node_modules/.vite/hugo_site');
/** `themes/`に置いた写し。 */
export const themes = join(site, 'themes');
/** 配るフォルダー。 */
export const served_output = join(root, 'node_modules/.vite/samples');
/** モジュールとして読み込んだ分。配らずに、比べるだけに使う。 */
export const module_output = join(site, 'module_output');

/** 版ごとの、出力のフォルダー名（URLの先頭にもなる）。 */
export const builds = [
	{ version: '0.173.2', name: 'hugo' },
	{ version: '0.154.0', name: 'hugo_min' }
] as const;
