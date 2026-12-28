<script lang="ts">
	import { onMount } from 'svelte';
	import {
		AppIcon, Button, CaptionPanel, CodeBlock, DataTable, Figure, Frame, Header,
		Notice, Outline, OutlineSection, TextInput, TitleBlock, TreeNav
	} from '../svelte/index.js';
	import type { CodePart, Column } from '../svelte/index.js';
	import { create_translate, detect_locale, store_locale, toggle_pseudo } from './i18n.js';
	import type { Locale } from './i18n.js';

	// 書き出したHTMLは原文なので、原文で始めてから、読み込んだあとに決め直す
	let locale = $state<Locale>('ja');
	const t = $derived(create_translate(locale));
	onMount(() => {
		locale = detect_locale();
	});
	$effect(() => {
		document.documentElement.lang = locale;
	});

	interface Entry { start: string; note: string; minutes: number }

	const nav = $derived([
		{ label: t('sample.nav.works'), href: '/works' },
		{ label: t('sample.nav.notes'), href: '/notes' },
		{ label: t('sample.nav.about'), href: '/about' }
	]);
	const tree = $derived([
		{ label: t('sample.tree.apps'), href: '/apps', children: [{ label: t('sample.app_name'), href: '/apps/hitotoki' }] },
		{ label: t('sample.tree.songs'), href: '/songs', children: [
			{ label: t('sample.song.title'), href: '/songs/first_train', children: [
				{ label: t('sample.tree.story'), href: '/songs/first_train/story' },
				{ label: t('sample.tree.lyrics'), href: '/songs/first_train/lyrics' }
			] }
		] }
	]);
	const columns: Column<Entry>[] = $derived([
		{ key: 'start', label: t('sample.table.start') },
		{ key: 'note', label: t('sample.table.note') },
		{ key: 'minutes', label: t('sample.table.length'), numeric: true, value: ({ minutes }) => t('sample.table.minutes', { minutes }) }
	]);
	const entries: Entry[] = $derived([
		{ start: '13:05', note: t('sample.table.row_plot'), minutes: 50 },
		{ start: '14:10', note: t('sample.table.row_walk'), minutes: 25 },
		{ start: '14:40', note: t('sample.table.row_midi'), minutes: 65 }
	]);
	const code: CodePart[] = [
		['// 区切りを1件ずつ残す', 'comment'], '\n',
		['export function', 'keyword'], ' ', ['addBreak', 'function'], '(memo: ', ['string', 'type'], ') {\n  ',
		['if', 'keyword'], ' (memo !== ', ['"休憩"', 'string'], ') log.', ['push', 'function'], '({ memo });\n}'
	];

	// 利用者が書き換えるまでは、ロケールに合わせた初期値を見せる
	let edited_task = $state<string>();
	let edited_minutes = $state<string>();
	const task = $derived(edited_task ?? t('sample.input.task_value'));
	const minutes = $derived(edited_minutes ?? t('sample.input.minutes_value'));
	const minutes_error = $derived(/^\d+$/.test(minutes) ? undefined : t('sample.input.minutes_error'));

	function toggle_locale() {
		locale = toggle_pseudo(locale);
		store_locale(locale);
	}

	function toggle_theme() {
		const root = document.documentElement;
		root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
	}
</script>

<svelte:head><title>{t('catalog.title')}</title></svelte:head>

<main>
	<div class="top">
		<h1>{t('catalog.title')}</h1>
		{#if import.meta.env.DEV}<Button onclick={toggle_locale}>{t('catalog.toggle_locale')}</Button>{/if}
		<Button onclick={toggle_theme}>{t('catalog.toggle_theme')}</Button>
	</div>

	<section><h2>Header</h2><Header brand={t('sample.app_name')} items={nav} current="/works/hitotoki" aria-label={t('sample.nav.label')} /></section>
	<section><h2>TreeNav</h2>
		<div class="narrow"><Frame style="padding:16px 0 16px 8px"><TreeNav items={tree} current="/apps/hitotoki" aria-label={t('sample.tree.label')} /></Frame></div>
	</section>
	<section><h2>Button</h2>
		<div class="row"><Button primary>{t('sample.button.mark_break')}</Button><Button>{t('sample.button.rest')}</Button><Button disabled>{t('sample.button.export')}</Button><Button href="#text_input">{t('sample.button.go_to_input')}</Button></div>
	</section>
	<section id="text_input"><h2>TextInput</h2>
		<Frame padded><div class="stack">
			<TextInput label={t('sample.input.task_label')} bind:value={() => task, (value) => (edited_task = value)} />
			<TextInput label={t('sample.input.minutes_label')} bind:value={() => minutes, (value) => (edited_minutes = value)} error={minutes_error} inputmode="numeric" />
		</div></Frame>
	</section>
	<section><h2>Notice</h2>
		<div class="stack">
			<Notice kind="error" title={t('sample.notice.error_title')}>{t('sample.notice.error_body')}</Notice>
			<Notice kind="warning" title={t('sample.notice.warning_title')}>{t('sample.notice.warning_body')}</Notice>
			<Notice title={t('sample.notice.info_title')}>{t('sample.notice.info_body')}</Notice>
			<Notice kind="success" title={t('sample.notice.success_title')}>{t('sample.notice.success_body')}</Notice>
		</div>
	</section>
	<section><h2>DataTable</h2><Frame><DataTable label={t('sample.table.label')} {columns} rows={entries} rowKey={(row) => row.start} selected="14:40" /></Frame></section>
	<section><h2>CodeBlock</h2><CodeBlock label={t('sample.code.label')} {code} /></section>
	<section><h2>{t('catalog.frame_heading')}</h2>
		<div class="stack">
			<Frame padded titleBlock={[t('sample.document.name'), '4 / 18']}>{t('sample.frame.title_block_body')}</Frame>
			<div class="narrow"><Frame padded shadow>{t('sample.frame.shadow_body')}</Frame></div>
			<div><TitleBlock items={[t('sample.app_name'), '1.0', t('sample.document.year')]} /></div>
		</div>
	</section>
	<section><h2>Outline</h2>
		<Frame padded><Outline firstHeading={3}>
			<OutlineSection title={t('sample.outline.level_1')}>
				<OutlineSection title={t('sample.outline.level_2')}>
					<p>{t('sample.outline.level_2_body')}</p>
					<OutlineSection title={t('sample.outline.level_3')}><p class="fz-note">{t('sample.outline.level_3_body')}</p></OutlineSection>
				</OutlineSection>
			</OutlineSection>
		</Outline></Frame>
	</section>
	<section><h2>Figure</h2>
		<Figure label={t('sample.figure.label')} width={720} height={312} titleBlock={[t('sample.figure.name'), t('sample.figure.view')]}>
			<rect width="720" height="312" class="fz-rose" />
			<circle cx="360" cy="156" r="92" class="fz-object" />
			<path d="M360 92v64l44 28" class="fz-stroke fz-joint" />
			<path d="M360 44v224M248 156h224" class="fz-center" />
		</Figure>
	</section>
	<section><h2>AppIcon</h2>
		<div class="row">
			<AppIcon label={t('sample.icon.timer')}><circle cx="80" cy="80" r="50" class="fz-icon-object" /><path d="M80 46V80l22 14" class="fz-icon-line fz-joint" /></AppIcon>
			<AppIcon label={t('sample.icon.music')} color="rose"><path d="M66 112V42h52v58" class="fz-icon-line" /><circle cx="51" cy="112" r="16" class="fz-icon-object" /><circle cx="103" cy="100" r="16" class="fz-icon-object" /></AppIcon>
			<AppIcon label={t('sample.icon.document')} color="slate" bleed><path d="M42 28h50l26 26v78H42z" class="fz-icon-object" /><path d="M58 72h28M70 92h32M70 112h20" class="fz-icon-line" /></AppIcon>
		</div>
	</section>
	<section><h2>CaptionPanel</h2>
		<CaptionPanel title={t('sample.song.title')} subtitle={t('sample.song.subtitle')} details={[t('sample.document.year'), t('sample.song.kind'), t('sample.song.length')]} firstHeading={3} style="max-width:520px">
			<p>{t('sample.song.body')}</p>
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
