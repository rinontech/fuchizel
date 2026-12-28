<script lang="ts">
	import * as Carbon from 'carbon-components-svelte';
	import { Button, DataTable, Frame, TextInput } from '../../src/svelte/index.js';

	let { name }: { name: string } = $props();

	const entries = [
		{ id: '13:05', note: 'プロットを直す', minutes: 50 },
		{ id: '14:10', note: '散歩をする', minutes: 25 },
		{ id: '14:40', note: 'MIDIを打ち込む', minutes: 65 }
	];
	const headers = [
		{ key: 'id', value: '開始' },
		{ key: 'note', value: '内容' },
		{ key: 'minutes', value: '長さ（分）' }
	] as const;
	const kinds = [
		{ id: 'app', text: 'アプリ' },
		{ id: 'song', text: '音楽' },
		{ id: 'document', text: '文書' }
	];
	const button_kinds = [
		['primary', '保存する'],
		['secondary', '休憩する'],
		['tertiary', '書き出す'],
		['ghost', '取り消す'],
		['danger', '削除する'],
		['danger-tertiary', '履歴を消す'],
		['danger-ghost', '破棄する']
	] as const;

	let kind = $state('song');
	let modal_open = $state(false);
</script>

<h2 class="heading-02">{name}</h2>
<div class="pair">
	<div class="column">
		<h3 class="heading-03">Fuchizel</h3>
		<div class="row"><Button primary>保存する</Button><Button>休憩する</Button><Button disabled>書き出す</Button></div>
		<Frame padded>
			<div class="column">
				<TextInput label="今やること" value="二番の情景を決める" />
				<TextInput label="長さ（分）" value="二十" error="数字で入力してください。例：20" />
			</div>
		</Frame>
		<Frame>
			<DataTable
				label={`Fuchizelの記録（${name}）`}
				columns={[{ key: 'id', label: '開始' }, { key: 'note', label: '内容' }, { key: 'minutes', label: '長さ（分）', numeric: true }]}
				rows={entries}
				rowKey={(row) => row.id}
				selected="14:10"
			/>
		</Frame>
	</div>

	<div class="column">
		<h3 class="heading-03">Carbon</h3>
		<div class="row" data-testid="buttons">
			{#each button_kinds as [name, text] (name)}<Carbon.Button kind={name}>{text}</Carbon.Button>{/each}
			<Carbon.Button disabled>使えない</Carbon.Button>
			<Carbon.Button kind="tertiary" onclick={() => (modal_open = true)}>確認を開く</Carbon.Button>
		</div>
		<Frame padded>
			<div class="column">
				<Carbon.TextInput labelText="作品名" placeholder="例：始発" helperText="あとから変えられます。" />
				<Carbon.TextInput labelText="ページ数" value="四" invalid invalidText="数字で入力してください。例：4" />
				<Carbon.TextInput labelText="版" value="0.9" warn warnText="前の版より小さい番号です。" />
				<Carbon.TextInput labelText="署名" value="変更できません" disabled />
				<Carbon.Dropdown labelText="種類" items={kinds} bind:selectedId={kind} />
				<Carbon.DatePicker datePickerType="single" locale="ja" dateFormat="Y/m/d" value="2026/12/15">
					<Carbon.DatePickerInput labelText="締め切り" placeholder="年/月/日" iconDescription="カレンダーを開く" />
				</Carbon.DatePicker>
				<Carbon.DatePicker datePickerType="range" locale="ja" dateFormat="Y/m/d" valueFrom="2026/12/08" valueTo="2026/12/17">
					<Carbon.DatePickerInput labelText="開始日" placeholder="年/月/日" iconDescription="カレンダーを開く" />
					<Carbon.DatePickerInput labelText="終了日" placeholder="年/月/日" iconDescription="カレンダーを開く" />
				</Carbon.DatePicker>
			</div>
		</Frame>
		<Carbon.DataTable title="Carbonの記録" selectable sortable selectedRowIds={['14:10']} {headers} rows={entries} />
	</div>
</div>

<!-- Carbonはイベントの書き方が古いままなので、警告を消す -->
<!-- svelte-ignore event_directive_deprecated -->
<Carbon.Modal
	bind:open={modal_open}
	modalHeading="作品を保存する"
	modalLabel="確認"
	primaryButtonText="保存する"
	secondaryButtonText="取り消す"
	iconDescription="閉じる"
	on:click:button--secondary={() => (modal_open = false)}
	on:submit={() => (modal_open = false)}
>
	<p>同じ名前の作品があります。上書きしますか。</p>
	<Carbon.TextInput labelText="別の名前" placeholder="例：始発（改）" />
</Carbon.Modal>

<style>
	h2 {
		margin: 0 0 var(--spacing-05);
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr));
		gap: var(--spacing-07);
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-06);
		min-width: 0;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--spacing-05);
	}
</style>
