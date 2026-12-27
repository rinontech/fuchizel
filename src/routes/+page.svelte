<script lang="ts">
	import {
		AppIcon, Button, CaptionPanel, CodeBlock, DataTable, Figure, Frame, Header,
		Notice, Outline, OutlineSection, TextInput, TitleBlock, TreeNav
	} from '../svelte/index.js';
	import type { CodePart, Column } from '../svelte/index.js';

	interface Entry { start: string; note: string; minutes: number }

	const nav = [
		{ label: '作品', href: '/works' },
		{ label: '記事', href: '/notes' },
		{ label: 'この人について', href: '/about' }
	];
	const tree = [
		{ label: 'アプリ', href: '/apps', children: [{ label: 'ひととき', href: '/apps/hitotoki' }] },
		{ label: '曲', href: '/songs', children: [
			{ label: '始発を待つ', href: '/songs/first_train', children: [
				{ label: '短編', href: '/songs/first_train/story' },
				{ label: '歌詞', href: '/songs/first_train/lyrics' }
			] }
		] }
	];
	const columns: Column<Entry>[] = [
		{ key: 'start', label: '開始' },
		{ key: 'note', label: '内容' },
		{ key: 'minutes', label: '長さ', numeric: true, value: (row) => `${row.minutes}分` }
	];
	const entries: Entry[] = [
		{ start: '13:05', note: 'プロットの見直し', minutes: 50 },
		{ start: '14:10', note: '散歩', minutes: 25 },
		{ start: '14:40', note: '打ち込み、前奏', minutes: 65 }
	];
	const code: CodePart[] = [
		['// 区切りを1件ずつ残す', 'comment'], '\n',
		['export function', 'keyword'], ' ', ['addBreak', 'function'], '(memo: ', ['string', 'type'], ') {\n  ',
		['if', 'keyword'], ' (memo !== ', ['"休憩"', 'string'], ') log.', ['push', 'function'], '({ memo });\n}'
	];

	let minutes = $state('二十');
	const minutes_error = $derived(/^\d+$/.test(minutes) ? undefined : '数字で入力してください。例：20');

	function toggle_theme() {
		const root = document.documentElement;
		root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
	}
</script>

<svelte:head><title>Fuchizelの部品</title></svelte:head>

<main>
	<div class="top">
		<h1>Fuchizelの部品</h1>
		<Button onclick={toggle_theme}>明暗を切り替える</Button>
	</div>

	<section><h2>Header</h2><Header brand="ひととき" items={nav} current="/works/hitotoki" aria-label="見本の案内" /></section>
	<section><h2>TreeNav</h2>
		<div class="narrow"><Frame style="padding:16px 0 16px 8px"><TreeNav items={tree} current="/apps/hitotoki" aria-label="見本の階層" /></Frame></div>
	</section>
	<section><h2>Button</h2>
		<div class="row"><Button primary>区切りをつける</Button><Button>休む</Button><Button disabled>書き出す</Button><Button href="#text_input">入力欄へ移る</Button></div>
	</section>
	<section id="text_input"><h2>TextInput</h2>
		<Frame padded><div class="stack">
			<TextInput label="いま何をしているか" value="二番の情景を決める" />
			<TextInput label="長さ（分）" bind:value={minutes} error={minutes_error} inputmode="numeric" />
		</div></Frame>
	</section>
	<section><h2>Notice</h2>
		<div class="stack">
			<Notice kind="error" title="保存できませんでした">空き容量を増やしてから、もう一度保存してください。</Notice>
			<Notice kind="warning" title="下書きが古くなっています">別の端末で新しい版が保存されています。</Notice>
			<Notice title="休憩は合計に入りません">記録には残ります。</Notice>
			<Notice kind="success" title="書き出しました">書類フォルダに保存しました。</Notice>
		</div>
	</section>
	<section><h2>DataTable</h2><Frame><DataTable label="今日の記録" {columns} rows={entries} rowKey={(row) => row.start} selected="14:40" /></Frame></section>
	<section><h2>CodeBlock</h2><CodeBlock label="区切りを残す関数" {code} /></section>
	<section><h2>FrameとTitleBlock</h2>
		<div class="stack">
			<Frame padded titleBlock={['決め方の手引き', '4 / 18']}>枠の右下に、表題欄を付けた面。</Frame>
			<div class="narrow"><Frame padded shadow>ほかの面に重なる面だけに、影を付ける。</Frame></div>
			<div><TitleBlock items={['ひととき', '1.0', '2026年']} /></div>
		</div>
	</section>
	<section><h2>Outline</h2>
		<Frame padded><Outline firstHeading={3}>
			<OutlineSection title="つくり方">
				<OutlineSection title="画面を先に見る">
					<p>見本を並べて選び、決まったことだけを文章にします。</p>
					<OutlineSection title="選ぶときの基準"><p class="fz-note">自分が理解しやすいか、しっくりくるか。</p></OutlineSection>
				</OutlineSection>
			</OutlineSection>
		</Outline></Frame>
	</section>
	<section><h2>Figure</h2>
		<Figure label="時計の図" width={720} height={312} titleBlock={['時計', '正面']}>
			<rect width="720" height="312" class="fz-rose" />
			<circle cx="360" cy="156" r="92" class="fz-object" />
			<path d="M360 92v64l44 28" class="fz-stroke fz-joint" />
			<path d="M360 44v224M248 156h224" class="fz-center" />
		</Figure>
	</section>
	<section><h2>AppIcon</h2>
		<div class="row">
			<AppIcon label="タイマー"><circle cx="80" cy="80" r="50" class="fz-icon-object" /><path d="M80 46V80l22 14" class="fz-icon-line fz-joint" /></AppIcon>
			<AppIcon label="音楽" color="rose"><path d="M66 112V42h52v58" class="fz-icon-line" /><circle cx="51" cy="112" r="16" class="fz-icon-object" /><circle cx="103" cy="100" r="16" class="fz-icon-object" /></AppIcon>
			<AppIcon label="文書" color="slate" bleed><path d="M42 28h50l26 26v78H42z" class="fz-icon-object" /><path d="M58 72h28M70 92h32M70 112h20" class="fz-icon-line" /></AppIcon>
		</div>
	</section>
	<section><h2>CaptionPanel</h2>
		<CaptionPanel title="始発を待つ" subtitle="Waiting for the First Train" details={['2026年', '短編、楽曲', '3分48秒']} firstHeading={3} style="max-width:520px">
			<p>終電を逃した二人が、始発までの四時間を過ごす。話し声が減るほど音数が増えるように組んだ。</p>
		</CaptionPanel>
	</section>
</main>

<style>
	main { box-sizing: border-box; max-width: 960px; padding: 40px 32px 96px; }
	section { margin-top: 48px; }
	h1 { margin: 0; font: 700 32px/40px var(--font-sans); }
	h2 { margin: 0 0 16px; font: 600 20px/28px var(--font-sans); }
	.top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 24px; }
	.row { display: flex; flex-wrap: wrap; gap: 16px; }
	.stack { display: grid; gap: 24px; }
	.narrow { max-width: 320px; }
	@media (max-width: 480px) { main { padding-inline: 16px; } }
</style>
