// 見本の入力（samples.ts）を、Hugoに渡すJSONと、ショートコードの見本のMarkdownにする。
import { ja } from '../../../src/routes/messages/ja.js';
import { pages } from '../samples.js';
import type { ComponentName, ComponentNode, ComponentProps, Content, ElementNode, Row, Sample } from '../samples.js';

/** 部品が引数で受け取る名前。ほかは、`attrs`の辞書に入れて渡す。 */
const own: { [Name in ComponentName]: readonly (keyof ComponentProps[Name])[] } = {
	AppIcon: ['label', 'color', 'size', 'bleed'],
	Button: ['primary', 'href'],
	CaptionPanel: ['title', 'subtitle', 'details', 'firstHeading'],
	CodeBlock: ['code', 'label', 'class'],
	DataTable: ['label', 'columns', 'rows', 'rowKey', 'selected', 'class'],
	Figure: ['label', 'width', 'height', 'titleBlock', 'class'],
	Frame: ['titleBlock', 'padded', 'shadow'],
	Header: ['brand', 'items', 'current'],
	Notice: ['kind', 'title'],
	Outline: ['firstHeading'],
	OutlineSection: ['title'],
	TextInput: ['label', 'value', 'error'],
	TitleBlock: ['items', 'full'],
	TreeNav: ['items', 'current']
};

/** `with partial`で中身を囲む部品。 */
const wraps: readonly ComponentName[] = ['AppIcon', 'Button', 'CaptionPanel', 'Figure', 'Frame', 'Notice', 'Outline', 'OutlineSection'];

const file_name = (name: string) => name.replace(/(?<!^)[A-Z]/g, '_$&').toLowerCase();
const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** 部品を含まない中身を、HTMLの文字列にする。 */
function markup(content: Content): string {
	if (typeof content === 'string') return escape(content);
	const { tag, attributes = {}, children = [] } = content as ElementNode;
	const written = Object.entries(attributes).map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
	return `<${tag}${written}>${children.map(markup).join('')}</${tag}>`;
}

/** Hugoの表には関数を渡せないので、整えた値を行に入れる。HTMLは`{ safe }`にして、描く側で`safeHTML`にする。 */
function formatted_rows({ columns, rows, cell }: ComponentProps['DataTable']) {
	return rows.map((row: Row) => {
		const result: Record<string, unknown> = { ...row };
		for (const column of columns) {
			if (cell) {
				const content = cell(row, column);
				result[column.key] = typeof content === 'string' ? content : { safe: markup(content) };
			} else if (column.value) {
				result[column.key] = String(column.value(row));
			}
		}
		return result;
	});
}

interface Outline { level: number; first_heading?: number }

function convert(content: Content, outline: Outline): unknown {
	if (typeof content === 'string') return content;
	if ('tag' in content) return { ...content, children: (content.children ?? []).map((child) => convert(child, outline)) };

	const node = content as ComponentNode;
	const names = own[node.component] as readonly string[];
	const props: Record<string, unknown> = {};
	const attrs: Record<string, unknown> = {};
	for (const [name, value] of Object.entries(node.props)) (names.includes(name) ? props : attrs)[name] = value;
	let inner = outline;
	if (node.component === 'DataTable') {
		delete props.cell;
		delete attrs.cell;
		props.columns = node.props.columns.map(({ key, label, numeric }) => ({ key, label, numeric }));
		props.rows = formatted_rows(node.props);
	} else if (node.component === 'Outline') {
		inner = { level: 0, first_heading: node.props.firstHeading };
	} else if (node.component === 'OutlineSection') {
		// Hugoは親から深さを受け取らないので、描く側で数えて渡す
		inner = { ...outline, level: outline.level + 1 };
		props.level = inner.level;
		props.firstHeading = outline.first_heading;
	}
	return {
		file: file_name(node.component),
		wraps: wraps.includes(node.component),
		props: { ...props, attrs },
		children: (node.children ?? []).map((child) => convert(child, inner))
	};
}

const convert_sample = ({ name, content, narrow }: Sample) => ({ name, narrow: narrow ?? false, content: content.map((node) => convert(node, { level: 0 })) });

/** 説明文のIDを自動で作る見本は、Hugoでは描けないので除く。 */
export function samples_json(fonts: readonly string[]): string {
	return JSON.stringify({
		fonts,
		pages: Object.fromEntries(Object.entries(pages).map(([page, sections]) => [
			page,
			sections.map(({ heading, layout, samples }) => ({ heading, layout: layout ?? '', samples: samples.filter((sample) => !sample.generated_id).map(convert_sample) }))
		]))
	});
}

const figure = (pages.index.flatMap((section) => section.samples).find(({ name }) => name === 'figure')!.content[0] as ComponentNode & { component: 'Figure' });

/** ショートコードの見本。`sample`は、検査が見本を見分けるための、検査用のページのショートコード。 */
export function shortcodes_markdown(): string {
	const sample = (name: string, body: string) => `{{< sample "${name}" >}}${body}{{< /sample >}}`;
	const block = (name: string, parameters: string, body: string) => `{{< fuchizel/${name} ${parameters} >}}\n${body}\n{{< /fuchizel/${name} >}}`;
	const { label, width, height, titleBlock } = figure.props;
	return [
		'---\ntitle: shortcodes\n---',
		sample('frame', block('frame', '', ja['sample.frame.shadow_body'])),
		sample('notice_info', block('notice', `title="${ja['sample.notice.info_title']}"`, ja['sample.notice.info_body'])),
		sample('notice_warning', block('notice', `kind="warning" title="${ja['sample.notice.warning_title']}"`, ja['sample.notice.warning_body'])),
		sample('notice_title_only', `{{< fuchizel/notice kind="warning" title="${ja['sample.notice.warning_title']}" />}}`),
		// `|`の前後の空白（全角も）を除くことも確かめる
		sample('figure', block('figure', `label="${label}" width=${width} height=${height} titleBlock=" ${titleBlock!.join('　| ')} "`, (figure.children ?? []).map(markup).join('\n'))),
		sample('caption_panel_no_subtitle', block('caption_panel', `title="${ja['sample.song.title']}" details="${ja['sample.document.year']}"`, ja['sample.song.body'])),
		// ショートコードの中に、別のショートコードを置く
		sample('nested', block('frame', 'padded=true shadow=true class="extra" id="nested"', `${ja['sample.frame.shadow_body']}\n\n${block('notice', `title="${ja['sample.notice.info_title']}"`, `**${ja['sample.notice.info_body']}**`)}`))
	].join('\n\n') + '\n';
}
