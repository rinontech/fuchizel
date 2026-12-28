import { defineConfig } from '@playwright/test';

/** 疑似ロケールは開発時だけなので、開発サーバーでも検査する。 */
export const development_url = 'http://localhost:4174';

export default defineConfig({
	testDir: 'tests',
	use: { baseURL: 'http://localhost:4173', channel: process.env.PLAYWRIGHT_CHANNEL },
	webServer: [
		{ command: 'bun run build && bunx vite preview --port 4173 --strictPort', url: 'http://localhost:4173' },
		{ command: 'bunx vite dev --port 4174 --strictPort', url: development_url }
	]
});
