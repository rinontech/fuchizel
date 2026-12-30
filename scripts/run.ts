import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

/** node_modules に入れた道具を、今のBunで動かす。並べて動かせるように、表示は失敗したときだけ返す。 */
export function run_quietly(command: readonly string[]): Promise<void> {
	return new Promise((resolve, reject) => {
		const child = spawn(process.execPath, ['run', ...command], { cwd: root });
		const output: Buffer[] = [];
		child.stdout.on('data', (data: Buffer) => output.push(data));
		child.stderr.on('data', (data: Buffer) => output.push(data));
		child.on('error', reject);
		child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${command.join(' ')}\n${Buffer.concat(output)}`))));
	});
}

/** すべて終わるのを待ち、失敗したものをまとめて表示して終わる。 */
export async function all_or_exit(tasks: readonly Promise<void>[]): Promise<void> {
	const failures = (await Promise.allSettled(tasks)).filter((result) => result.status === 'rejected');
	if (failures.length === 0) return;
	for (const { reason } of failures) console.error((reason as Error).message);
	process.exit(1);
}
