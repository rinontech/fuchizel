// 版を固定したHugoをGitHub Releasesから取得して、SHA-256を確かめ、node_modules/.cache/hugo/に置く。
// 手元に入っているHugoは使わない。直接動かすと、両方の版を用意して、版を表示する。
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';

/** 下限の版と、ふだん使う版。検査は両方で行う。 */
export const hugo_versions = ['0.154.0', '0.173.2'] as const;

export type HugoVersion = (typeof hugo_versions)[number];

// 配布物の名前の末尾と、公式の hugo_{版}_checksums.txt の値
const checksums: Record<HugoVersion, Record<string, string>> = {
	'0.154.0': {
		'windows-amd64.zip': '6f4fb1de75d44dab0e4ea7400dc261dd9d33c38720e53294569092e276d33dba',
		'windows-arm64.zip': 'f64a29c1bac4df1e007a5247aaeb82836d54c7ea488c4f6b5a42739874d98f8c',
		'linux-amd64.tar.gz': 'd08dc85acc3ab19843a2607dbfad8d395fde76f7a8bfc39b73da113baf829532',
		'linux-arm64.tar.gz': '8c2e2642024e3d199254441dbe6763b4dfaa977a3f63003e42654e3d67fca175',
		'darwin-universal.pkg': '9f6fa80e30c219a4a7157e6946e6b5670d3b2d19215177b7d79a9bf064e8b024'
	},
	'0.173.2': {
		'windows-amd64.zip': '21358ce6fb3f55c34d029aab1be4b25026438f5bf370a6edff2f1f7ee7165052',
		'windows-arm64.zip': 'b2c7d6807c83230df2541a537fb4601d851723856b874249d6dfcb21cdfc4e12',
		'linux-amd64.tar.gz': '39c0e752107a8c38249cc44d5202c702b449a691619f977c4d011bec052c8d02',
		'linux-arm64.tar.gz': '403364b52817f753c4e14915b3f847e6ec4ece5c8628b21b8801c0cf1f7c7048',
		'darwin-universal.pkg': 'c822d34d40f5bb0c81e47aff7d720d12824a4df3245689312f50be4eb135103a'
	}
};

const cache = fileURLToPath(new URL('../node_modules/.cache/hugo/', import.meta.url));
const executable = process.platform === 'win32' ? 'hugo.exe' : 'hugo';

function target(): string {
	if (process.platform === 'darwin') return 'darwin-universal.pkg';
	const arch = process.arch === 'x64' ? 'amd64' : process.arch;
	return process.platform === 'win32' ? `windows-${arch}.zip` : `${process.platform}-${arch}.tar.gz`;
}

/** 配布物から実行ファイルを取り出して、その場所を返す。 */
function extract(data: Uint8Array, directory: string): string {
	const file = join(directory, executable);
	if (process.platform === 'win32') {
		const binary = unzipSync(data, { filter: ({ name }) => name === executable })[executable];
		if (!binary) throw new Error(`配布物に${executable}がありません`);
		writeFileSync(file, binary);
		return file;
	}

	const archive = join(directory, target());
	writeFileSync(archive, data);
	if (process.platform !== 'darwin') {
		execFileSync('tar', ['-xzf', archive, '-C', directory, executable]);
		return file;
	}

	// `.pkg`は展開するだけで、インストールしない
	const expanded = join(directory, 'pkg');
	execFileSync('pkgutil', ['--expand-full', archive, expanded]);
	const entry = readdirSync(expanded, { recursive: true, withFileTypes: true }).find(
		(found) => found.isFile() && found.name === executable
	);
	if (!entry) throw new Error(`配布物に${executable}がありません`);
	return join(entry.parentPath, entry.name);
}

/** 指定した版の実行ファイルの場所を返す。なければ取得する。 */
export async function ensure_hugo(version: HugoVersion): Promise<string> {
	const directory = join(cache, version);
	const installed = join(directory, executable);
	if (existsSync(installed)) return installed;

	const name = `hugo_${version}_${target()}`;
	const expected = checksums[version][target()];
	if (!expected) throw new Error(`Hugo ${version}：対応していない環境です（${process.platform} ${process.arch}）`);

	const response = await fetch(`https://github.com/gohugoio/hugo/releases/download/v${version}/${name}`);
	if (!response.ok) throw new Error(`${name}：取得できません（${response.status}）`);
	const data = new Uint8Array(await response.arrayBuffer());
	const actual = createHash('sha256').update(data).digest('hex');
	if (actual !== expected) throw new Error(`${name}：SHA-256が合いません（期待 ${expected}、実際 ${actual}）`);

	// 途中で止まっても壊れたものが残らないように、別の場所に取り出してから移す
	mkdirSync(directory, { recursive: true });
	const work = mkdtempSync(join(cache, 'work-'));
	try {
		const extracted = extract(data, work);
		if (process.platform !== 'win32') chmodSync(extracted, 0o755);
		renameSync(extracted, installed);
	} catch (error) {
		// 並べて動かしたほかの処理が先に置いた場合は、それを使う
		if (!existsSync(installed)) throw error;
	} finally {
		rmSync(work, { recursive: true, force: true });
	}
	return installed;
}

async function print_versions(): Promise<void> {
	for (const version of hugo_versions) {
		const hugo = await ensure_hugo(version);
		console.log(execFileSync(hugo, ['version'], { encoding: 'utf8' }).trim());
	}
}

// Playwrightからも読み込むので、一番外側では`await`を使わない
if (import.meta.main) void print_versions();
