import { defineConfig } from '@playwright/test';

/** 疑似ロケールは開発時だけなので、開発サーバーでも検査する。 */
export const development_url = 'http://localhost:4174';

/** Carbonの確認用のページ（tests/carbon）。見本ページとは別にビルドする。 */
export const carbon_url = 'http://localhost:4175';
const carbon_config = '--config tests/carbon/vite.config.ts';

/** 見本のページ（tests/samples）。フレームワークごとに、下の階層に置く。 */
export const samples_url = 'http://localhost:4176';

export default defineConfig({
	testDir: 'tests',
	// 期待するHTMLは、どのフレームワークもどのOSも同じものと比べる
	snapshotPathTemplate: 'tests/samples/expected/{arg}{ext}',
	use: { baseURL: 'http://localhost:4173', channel: process.env.PLAYWRIGHT_CHANNEL },
	webServer: [
		{ command: 'bun run build && bunx vite preview --port 4173 --strictPort', url: 'http://localhost:4173' },
		{ command: 'bunx vite dev --port 4174 --strictPort', url: development_url },
		{ command: `bunx vite build ${carbon_config} && bunx vite preview ${carbon_config} --port 4175 --strictPort`, url: carbon_url },
		{ command: 'bun run preview:samples', url: samples_url }
	]
});
