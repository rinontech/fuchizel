export type FigureColor = 'green' | 'rose' | 'slate';

export interface NavItem {
	label: string;
	href: string;
}

export interface TreeItem extends NavItem {
	children?: TreeItem[];
}

export type CodeTokenKind = 'keyword' | 'function' | 'type' | 'string' | 'comment';

/** 文字列はそのまま、組は [文字列, 種類] として色を付ける。 */
export type CodePart = string | readonly [text: string, kind: CodeTokenKind];

export interface Column<Row> {
	/** 列を区別する名前。`value` を省くと、行の同じ名前の値を表示する。 */
	key: string;
	label: string;
	/** 数値の列。右にそろえる。 */
	numeric?: boolean;
	value?: (row: Row) => string | number;
}

export type NoticeKind = 'info' | 'success' | 'warning' | 'error';
