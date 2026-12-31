// 型を調べる。設定が混ざらないように、src/core/とフレームワークごとに分け、並べて実行する。
import { packaged } from './frameworks.js';
import type { PackagedFramework } from './frameworks.js';
import { all_or_exit, run_quietly } from './run.js';

// Hugoの部品はテンプレートなので、型の検査はない
const checks: Record<PackagedFramework, () => Promise<void>> = {
	// 見本ページ、scripts/、tests/ も、この設定で調べる
	async svelte() {
		await run_quietly(['svelte-kit', 'sync']);
		await run_quietly(['svelte-check', '--tsconfig', './tsconfig.json', '--fail-on-warnings']);
	},
	async astro() {
		await run_quietly(['tsc', '-p', 'src/astro', '--runExternalCode']);
		await run_quietly(['tsc', '-p', 'tests/samples/astro', '--runExternalCode']);
	},
	async react() {
		await run_quietly(['tsc', '-p', 'src/react', '--noEmit']);
		await run_quietly(['tsc', '-p', 'tests/samples/react']);
	},
	// `.vue`を読む道具は、`--runExternalCode`を付けたときだけ動く
	async vue() {
		await run_quietly(['tsc', '-p', 'src/vue', '--runExternalCode', '--noEmit']);
		await run_quietly(['tsc', '-p', 'tests/samples/vue', '--runExternalCode']);
	}
};

await all_or_exit([run_quietly(['tsc', '-p', 'src/core', '--noEmit']), ...packaged.map((framework) => checks[framework]())]);
