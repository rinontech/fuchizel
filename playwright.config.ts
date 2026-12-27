import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'tests',
	use: { baseURL: 'http://localhost:4173', channel: process.env.PLAYWRIGHT_CHANNEL },
	webServer: { command: 'bun run build && bunx vite preview --port 4173', url: 'http://localhost:4173' }
});
