// 見本の入力。フレームワークに依存しない形で1組だけ持ち、どの検査用のページもここから描く。
// 文言はS01の辞書から引く。属性はHTMLの名前で書く（Reactの`className`などへは、描く側で直す）。
import type { CodePart, Column, FigureColor, NavItem, NoticeKind, TreeItem } from '../../src/core/types.js';
import { ja } from '../../src/routes/messages/ja.js';

type Attributes = { class?: string; id?: string; style?: string; role?: string; title?: string } & { [name: `aria-${string}`]: string };
type HeadingNumber = 1 | 2 | 3 | 4;
export type Row = Record<string, string | number>;

export interface ComponentProps {
	AppIcon: { label: string; color?: FigureColor; size?: number; bleed?: boolean };
	Button: Attributes & { primary?: boolean; href?: string; target?: string; type?: 'submit'; name?: string; disabled?: boolean };
	CaptionPanel: Attributes & { title: string; subtitle?: string; details: readonly string[]; firstHeading?: HeadingNumber };
	CodeBlock: { code: string | readonly CodePart[]; label: string; class?: string };
	DataTable: {
		label: string;
		columns: readonly Column<Row>[];
		rows: readonly Row[];
		/** 鍵にする項目の名前。関数を受け取る部品には、`(row) => row[rowKey]`にして渡す。 */
		rowKey: string;
		selected?: string | number;
		cell?: (row: Row, column: Column<Row>) => Content;
		class?: string;
	};
	Figure: { label: string; width: number; height: number; titleBlock?: readonly string[]; class?: string };
	Frame: Attributes & { titleBlock?: readonly string[]; padded?: boolean; shadow?: boolean };
	Header: Attributes & { brand: string; items: readonly NavItem[]; current?: string };
	Notice: Attributes & { kind?: NoticeKind; title: string };
	Outline: Attributes & { firstHeading?: HeadingNumber };
	OutlineSection: Attributes & { title: string };
	TextInput: Attributes & {
		label: string;
		value?: string;
		/** 値が数字でない間だけ渡す（`input_error`）。AstroとHugoでは、`id`も要る。 */
		error?: string;
		type?: string;
		name?: string;
		placeholder?: string;
		inputmode?: 'numeric';
		autocomplete?: 'off';
		required?: boolean;
	};
	TitleBlock: Attributes & { items: readonly string[]; full?: boolean };
	TreeNav: Attributes & { items: readonly TreeItem[]; current?: string };
}

export type ComponentName = keyof ComponentProps;
export type ComponentNode = {
	[Name in ComponentName]: { component: Name; props: ComponentProps[Name]; children?: readonly Content[] };
}[ComponentName];

/** 部品の外に書くHTMLとSVG。 */
export interface ElementNode {
	tag: string;
	attributes?: Record<string, string>;
	children?: readonly Content[];
}

export type Content = string | ElementNode | ComponentNode;

export interface Sample {
	/** `data-sample`の値で、期待するHTML（`expected/`）のファイル名にもなる。 */
	name: string;
	content: readonly Content[];
	narrow?: boolean;
	/** 説明文のIDを自動で作れるフレームワークだけで描く。 */
	generated_id?: boolean;
}

export interface Section {
	heading: string;
	layout?: 'row' | 'stack';
	samples: readonly Sample[];
}

/** S01aの動き。値を数字に直すと、エラーが消える。 */
export function input_error(value: string, error: string | undefined): string | undefined {
	return /^\d+$/.test(value) ? undefined : error;
}

function component<Name extends ComponentName>(name: Name, props: ComponentProps[Name], ...children: Content[]): ComponentNode {
	return { component: name, props, ...(children.length > 0 && { children }) } as ComponentNode;
}

const element = (tag: string, attributes: Record<string, string>, ...children: Content[]): ElementNode => ({ tag, attributes, children });
const paragraph = (text: string, attributes: Record<string, string> = {}) => element('p', attributes, text);

const nav: NavItem[] = [
	{ label: ja['sample.nav.works'], href: '/works' },
	{ label: ja['sample.nav.notes'], href: '/notes' },
	{ label: ja['sample.nav.about'], href: '/about' }
];
const tree: TreeItem[] = [
	{ label: ja['sample.tree.apps'], href: '/apps', children: [{ label: ja['sample.app_name'], href: '/apps/hitotoki' }] },
	{ label: ja['sample.tree.songs'], href: '/songs', children: [
		{ label: ja['sample.song.title'], href: '/songs/first_train', children: [
			{ label: ja['sample.tree.story'], href: '/songs/first_train/story' },
			{ label: ja['sample.tree.lyrics'], href: '/songs/first_train/lyrics' }
		] }
	] }
];
const columns: Column<Row>[] = [
	{ key: 'start', label: ja['sample.table.start'] },
	{ key: 'note', label: ja['sample.table.note'] },
	{ key: 'minutes', label: ja['sample.table.length'], numeric: true, value: ({ minutes }) => ja['sample.table.minutes'].replace('{minutes}', String(minutes)) }
];
const rows: Row[] = [
	{ start: '13:05', note: ja['sample.table.row_plot'], minutes: 50 },
	{ start: '14:10', note: ja['sample.table.row_walk'], minutes: 25 },
	{ start: '14:40', note: ja['sample.table.row_midi'], minutes: 65 }
];
const code: CodePart[] = [
	['// 区切りを1件ずつ残す', 'comment'], '\n',
	['export function', 'keyword'], ' ', ['addBreak', 'function'], '(memo: ', ['string', 'type'], ') {\n  ',
	['if', 'keyword'], ' (memo !== ', ['"休憩"', 'string'], ') log.', ['push', 'function'], '({ memo });\n}'
];
const clock = [
	element('rect', { width: '720', height: '312', class: 'fz-rose' }),
	element('circle', { cx: '360', cy: '156', r: '92', class: 'fz-object' }),
	element('path', { d: 'M360 92v64l44 28', class: 'fz-stroke fz-joint' }),
	element('path', { d: 'M360 44v224M248 156h224', class: 'fz-center' })
];
const timer = [
	element('circle', { cx: '80', cy: '80', r: '50', class: 'fz-icon-object' }),
	element('path', { d: 'M80 46V80l22 14', class: 'fz-icon-line fz-joint' })
];

/** S01と同じ並び。 */
const catalog: Section[] = [
	{ heading: 'Header', samples: [
		{ name: 'header', content: [component('Header', { brand: ja['sample.app_name'], items: nav, current: '/works/hitotoki', 'aria-label': ja['sample.nav.label'] })] }
	] },
	{ heading: 'TreeNav', samples: [
		{ name: 'tree_nav', narrow: true, content: [
			component('Frame', { style: 'padding:16px 0 16px 8px' }, component('TreeNav', { items: tree, current: '/apps/hitotoki', 'aria-label': ja['sample.tree.label'] }))
		] }
	] },
	{ heading: 'Button', layout: 'row', samples: [
		{ name: 'button_primary', content: [component('Button', { primary: true }, ja['sample.button.mark_break'])] },
		{ name: 'button', content: [component('Button', {}, ja['sample.button.rest'])] },
		{ name: 'button_disabled', content: [component('Button', { disabled: true }, ja['sample.button.export'])] },
		{ name: 'button_link', content: [component('Button', { href: '#minutes' }, ja['sample.button.go_to_input'])] }
	] },
	{ heading: 'TextInput', samples: [
		{ name: 'text_input', content: [
			component('Frame', { padded: true }, element('div', { class: 'stack' },
				component('TextInput', { label: ja['sample.input.task_label'], value: ja['sample.input.task_value'] }),
				component('TextInput', { id: 'minutes', label: ja['sample.input.minutes_label'], value: ja['sample.input.minutes_value'], error: ja['sample.input.minutes_error'], inputmode: 'numeric' })
			))
		] }
	] },
	{ heading: 'Notice', layout: 'stack', samples: [
		{ name: 'notice_error', content: [component('Notice', { kind: 'error', title: ja['sample.notice.error_title'] }, ja['sample.notice.error_body'])] },
		{ name: 'notice_warning', content: [component('Notice', { kind: 'warning', title: ja['sample.notice.warning_title'] }, ja['sample.notice.warning_body'])] },
		{ name: 'notice_info', content: [component('Notice', { title: ja['sample.notice.info_title'] }, ja['sample.notice.info_body'])] },
		{ name: 'notice_success', content: [component('Notice', { kind: 'success', title: ja['sample.notice.success_title'] }, ja['sample.notice.success_body'])] }
	] },
	{ heading: 'DataTable', samples: [
		{ name: 'data_table', content: [component('Frame', {}, component('DataTable', { label: ja['sample.table.label'], columns, rows, rowKey: 'start', selected: '14:40' }))] }
	] },
	{ heading: 'CodeBlock', samples: [
		{ name: 'code_block', content: [component('CodeBlock', { label: ja['sample.code.label'], code })] }
	] },
	{ heading: ja['catalog.frame_heading'], layout: 'stack', samples: [
		{ name: 'frame_title_block', content: [component('Frame', { padded: true, titleBlock: [ja['sample.document.name'], '4 / 18'] }, ja['sample.frame.title_block_body'])] },
		{ name: 'frame_shadow', narrow: true, content: [component('Frame', { padded: true, shadow: true }, ja['sample.frame.shadow_body'])] },
		{ name: 'title_block', content: [component('TitleBlock', { items: [ja['sample.app_name'], '1.0', ja['sample.document.year']] })] }
	] },
	{ heading: 'Outline', samples: [
		{ name: 'outline', content: [
			component('Frame', { padded: true }, component('Outline', { firstHeading: 3 },
				component('OutlineSection', { title: ja['sample.outline.level_1'] },
					component('OutlineSection', { title: ja['sample.outline.level_2'] },
						paragraph(ja['sample.outline.level_2_body']),
						component('OutlineSection', { title: ja['sample.outline.level_3'] }, paragraph(ja['sample.outline.level_3_body'], { class: 'fz-note' }))
					)
				)
			))
		] }
	] },
	{ heading: 'Figure', samples: [
		{ name: 'figure', content: [component('Figure', { label: ja['sample.figure.label'], width: 720, height: 312, titleBlock: [ja['sample.figure.name'], ja['sample.figure.view']] }, ...clock)] }
	] },
	{ heading: 'AppIcon', layout: 'row', samples: [
		{ name: 'app_icon', content: [component('AppIcon', { label: ja['sample.icon.timer'] }, ...timer)] },
		{ name: 'app_icon_rose', content: [component('AppIcon', { label: ja['sample.icon.music'], color: 'rose' },
			element('path', { d: 'M66 112V42h52v58', class: 'fz-icon-line' }),
			element('circle', { cx: '51', cy: '112', r: '16', class: 'fz-icon-object' }),
			element('circle', { cx: '103', cy: '100', r: '16', class: 'fz-icon-object' })
		)] },
		{ name: 'app_icon_bleed', content: [component('AppIcon', { label: ja['sample.icon.document'], color: 'slate', bleed: true },
			element('path', { d: 'M42 28h50l26 26v78H42z', class: 'fz-icon-object' }),
			element('path', { d: 'M58 72h28M70 92h32M70 112h20', class: 'fz-icon-line' })
		)] }
	] },
	{ heading: 'CaptionPanel', samples: [
		{ name: 'caption_panel', content: [
			component('CaptionPanel', {
				title: ja['sample.song.title'], subtitle: ja['sample.song.subtitle'], firstHeading: 3, style: 'max-width:520px',
				details: [ja['sample.document.year'], ja['sample.song.kind'], ja['sample.song.length']]
			}, paragraph(ja['sample.song.body']))
		] }
	] }
];

/** 境目の場合。省いたとき、属性を渡したとき、値が空や0のとき、末尾の`/`など。 */
const edges: Section[] = [
	{ heading: 'Header', layout: 'stack', samples: [
		{ name: 'header_trailing_slash', content: [component('Header', { brand: ja['sample.app_name'], items: nav.map(({ label, href }) => ({ label, href: `${href}/` })), current: '/works', class: 'extra', id: 'site_header', 'aria-label': ja['sample.nav.works'] })] },
		// 直下（/）は、ほかのページの上の階層として扱わない。前の部分だけが同じパスも、別のページとして扱う
		{ name: 'header_root', content: [component('Header', { brand: ja['sample.app_name'], items: [{ label: ja['sample.app_name'], href: '/' }, ...nav], current: '/works_old', 'aria-label': ja['sample.nav.notes'] })] },
		{ name: 'header_no_current', content: [component('Header', { brand: ja['sample.app_name'], items: nav, 'aria-label': ja['sample.nav.about'] })] }
	] },
	{ heading: 'TreeNav', layout: 'stack', samples: [
		{ name: 'tree_nav_trailing_slash', content: [component('TreeNav', { items: tree, current: '/songs/first_train/', class: 'extra', id: 'site_tree', 'aria-label': ja['sample.tree.songs'] })] },
		// 下の階層にいるときは、上の項目を現在地にしない
		{ name: 'tree_nav_below', content: [component('TreeNav', { items: tree, current: '/apps/hitotoki/draft', 'aria-label': ja['sample.tree.apps'] })] },
		{ name: 'tree_nav_no_current', content: [component('TreeNav', { items: [{ label: ja['sample.tree.story'], href: '/story', children: [] }], 'aria-label': ja['sample.tree.story'] })] }
	] },
	{ heading: 'Button', layout: 'row', samples: [
		{ name: 'button_attributes', content: [component('Button', { type: 'submit', name: 'export', class: 'extra', title: ja['sample.button.export'], 'aria-describedby': 'button_note' }, element('strong', {}, ja['sample.button.export'])), paragraph(ja['sample.notice.info_body'], { id: 'button_note' })] },
		{ name: 'button_link_attributes', content: [component('Button', { primary: true, href: '/works?page=2&sort=new', target: '_blank', class: 'extra' }, ja['sample.nav.works'])] },
		{ name: 'button_empty_href', content: [component('Button', { href: '' }, ja['sample.button.rest'])] }
	] },
	{ heading: 'TextInput', layout: 'stack', samples: [
		{ name: 'text_input_empty', content: [component('TextInput', { label: ja['sample.input.task_label'] })] },
		{ name: 'text_input_attributes', content: [component('TextInput', { label: ja['sample.table.note'], id: 'note', type: 'search', name: 'note', placeholder: ja['sample.table.row_walk'], autocomplete: 'off', required: true, class: 'extra', style: 'max-width:240px' })] },
		{ name: 'text_input_empty_error', content: [component('TextInput', { label: ja['sample.table.start'], id: 'start', error: '' })] },
		{ name: 'text_input_described', content: [
			component('TextInput', { label: ja['sample.table.length'], id: 'length', error: ja['sample.input.minutes_error'], 'aria-describedby': 'length_note' }),
			paragraph(ja['sample.notice.info_body'], { id: 'length_note' })
		] },
		{ name: 'text_input_generated_id', generated_id: true, content: [
			component('TextInput', { label: ja['sample.input.minutes_label'], value: ja['sample.input.minutes_value'], error: ja['sample.input.minutes_error'] }),
			component('TextInput', { label: ja['sample.table.length'], value: ja['sample.input.minutes_value'], error: ja['sample.input.minutes_error'] })
		] }
	] },
	{ heading: 'Notice', layout: 'stack', samples: [
		{ name: 'notice_title_only', content: [component('Notice', { kind: 'warning', title: ja['sample.notice.warning_title'] })] },
		{ name: 'notice_attributes', content: [component('Notice', { kind: 'error', title: ja['sample.notice.error_title'], role: 'alert', class: 'extra' }, element('a', { href: '#start' }, ja['sample.button.go_to_input']))] }
	] },
	{ heading: 'DataTable', layout: 'stack', samples: [
		{ name: 'data_table_no_selected', content: [component('DataTable', { label: ja['sample.table.note'], columns, rows, rowKey: 'start', class: 'extra' })] },
		// 鍵と値が0の行、値のない列
		{ name: 'data_table_zero', content: [component('DataTable', {
			label: ja['sample.table.length'], rowKey: 'minutes', selected: 0, rows: [{ minutes: 0 }, { minutes: 25, note: ja['sample.table.row_walk'] }],
			columns: [{ key: 'minutes', label: ja['sample.table.length'], numeric: true }, { key: 'note', label: ja['sample.table.note'] }]
		})] },
		{ name: 'data_table_cell', content: [component('DataTable', {
			label: ja['sample.table.start'], columns, rows, rowKey: 'start', selected: '13:05',
			cell: (row, column) => (column.key === 'note' ? element('strong', {}, String(row.note)) : column.value ? String(column.value(row)) : String(row[column.key]))
		})] }
	] },
	{ heading: 'CodeBlock', layout: 'stack', samples: [
		{ name: 'code_block_text', content: [component('CodeBlock', { label: ja['sample.code.label'], class: 'extra', code: '\n<a href="/">\n\t{{ 1 &amp; 2 }}  \n</a>\n' })] }
	] },
	{ heading: ja['catalog.frame_heading'], layout: 'stack', samples: [
		{ name: 'frame', content: [component('Frame', {}, paragraph(ja['sample.frame.shadow_body']))] },
		{ name: 'frame_attributes', content: [component('Frame', { padded: true, class: 'extra', id: 'frame', style: 'max-width:320px', role: 'group', 'aria-label': ja['sample.document.name'], titleBlock: ['A & B'] }, component('Button', {}, ja['sample.button.rest']))] },
		{ name: 'title_block_full', content: [component('Frame', {}, component('TitleBlock', { items: [ja['sample.song.kind'], ja['sample.song.length']], full: true, class: 'extra', id: 'title_block' }))] }
	] },
	{ heading: 'Outline', layout: 'stack', samples: [
		{ name: 'outline_default', content: [
			component('Outline', {},
				component('OutlineSection', { title: ja['sample.outline.level_1'] }, component('OutlineSection', { title: ja['sample.outline.level_2'] }, paragraph(ja['sample.outline.level_2_body']))),
				component('OutlineSection', { title: ja['sample.outline.level_3'] }, paragraph(ja['sample.outline.level_3_body']))
			)
		] },
		{ name: 'outline_attributes', content: [
			component('Outline', { firstHeading: 2, class: 'extra', id: 'outline' },
				component('OutlineSection', { title: ja['sample.outline.level_1'], class: 'extra', id: 'outline_1' },
					component('OutlineSection', { title: ja['sample.outline.level_2'], class: 'extra', id: 'outline_2' },
						component('OutlineSection', { title: ja['sample.outline.level_3'] })
					)
				)
			)
		] },
		{ name: 'outline_heading_4', content: [
			component('Outline', { firstHeading: 4 },
				component('OutlineSection', { title: ja['sample.outline.level_1'] },
					component('OutlineSection', { title: ja['sample.outline.level_2'] }, component('OutlineSection', { title: ja['sample.outline.level_3'] }, paragraph(ja['sample.outline.level_3_body'])))
				)
			)
		] }
	] },
	{ heading: 'Figure', samples: [
		{ name: 'figure_no_title_block', content: [component('Figure', { label: ja['sample.figure.name'], width: 720, height: 312, class: 'extra' }, ...clock)] }
	] },
	{ heading: 'AppIcon', samples: [
		{ name: 'app_icon_size', content: [component('AppIcon', { label: ja['sample.icon.timer'], color: 'slate', size: 48 }, ...timer)] }
	] },
	{ heading: 'CaptionPanel', layout: 'stack', samples: [
		{ name: 'caption_panel_no_subtitle', content: [component('CaptionPanel', { title: ja['sample.song.title'], details: [ja['sample.document.year']] }, paragraph(ja['sample.song.body']))] },
		{ name: 'caption_panel_attributes', content: [component('CaptionPanel', { title: ja['sample.song.title'], subtitle: ja['sample.song.subtitle'], details: [ja['sample.document.year'], ja['sample.song.kind']], firstHeading: 1, class: 'extra', id: 'caption' }, ja['sample.song.body'])] }
	] }
];

/** ページの名前（`{名前}.html`）と中身。 */
export const pages = { index: catalog, edges } as const;
export type PageName = keyof typeof pages;
