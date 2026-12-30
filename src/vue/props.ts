// 部品のpropsの型。`.vue`の中に書くと型定義を出力できないので、ここにまとめる。
// `/* @vue-ignore */`を付けた属性は、propsにせず、要素にそのまま渡す。
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes } from 'vue';
import type { CodePart, Column, FigureColor, NavItem, NoticeKind, TreeItem } from '../core/types.js';

export interface AppIconProps {
	label: string;
	/** アプリは緑、音楽はピンクベージュ、文書はブルーグレー。 */
	color?: FigureColor;
	size?: number;
	/** 枠線を外して色面を端まで伸ばす。OSが角を丸める環境で使う。 */
	bleed?: boolean;
}

interface ButtonType {
	type?: 'submit' | 'reset' | 'button';
}

export interface ButtonProps
	extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, 'type'>,
		/* @vue-ignore */ Omit<AnchorHTMLAttributes, 'type'>,
		/* @vue-ignore */ ButtonType {
	/** 主な操作。1画面に1つを目安にする。 */
	primary?: boolean;
	/** 渡すと、リンク（`<a>`）になる。 */
	href?: string;
}

export interface CodeBlockProps {
	/** 文字列、または色分けした部分の並び。 */
	code: string | readonly CodePart[];
	/** 読み上げに使う名前。 */
	label: string;
}

export interface DataTableProps<Row> {
	/** 表の名前。読み上げに使う。 */
	label: string;
	columns: readonly Column<Row>[];
	rows: readonly Row[];
	rowKey: (row: Row) => string | number;
	/** 選択中や現在の行の鍵。 */
	selected?: string | number;
}

export interface FigureProps {
	/** 図の内容を言葉で書いたもの。 */
	label: string;
	width: number;
	height: number;
	titleBlock?: readonly string[];
}

export interface FrameProps extends /* @vue-ignore */ HTMLAttributes {
	/** 右下の角に付ける表題欄。 */
	titleBlock?: readonly string[];
	padded?: boolean;
	/** ほかの面に重なる面だけに使う。 */
	shadow?: boolean;
}

export interface HeaderProps extends /* @vue-ignore */ HTMLAttributes {
	brand: string;
	/** 5つまで。 */
	items: readonly NavItem[];
	/** 現在のパス。Vue Routerでは `useRoute().path` を渡す。 */
	current?: string;
}

export interface NoticeProps extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
	kind?: NoticeKind;
	/** 何が起きたか。次にすることはスロットに書く。 */
	title: string;
}

export interface TitleBlockProps extends /* @vue-ignore */ HTMLAttributes {
	/** 欄に入れる短い情報。2〜4個。 */
	items: readonly string[];
	/** 面の下端いっぱいに広げる。 */
	full?: boolean;
}

export interface TreeNavProps extends /* @vue-ignore */ HTMLAttributes {
	/** 3段まで。 */
	items: readonly TreeItem[];
	/** 現在のパス。Vue Routerでは `useRoute().path` を渡す。 */
	current?: string;
}

export interface TreeBranchProps {
	nodes: readonly TreeItem[];
	current?: string;
	root?: boolean;
}

export interface CaptionPanelProps extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
	title: string;
	/** 原題か英題。 */
	subtitle?: string;
	/** 年、種類、長さや寸法。 */
	details: readonly string[];
	firstHeading?: 1 | 2 | 3 | 4;
}

export interface OutlineProps extends /* @vue-ignore */ HTMLAttributes {
	/** 階層1に使う見出し要素。ページにh1が別にあるときは2にする。見た目は変わらない。 */
	firstHeading?: 1 | 2 | 3 | 4;
}

export interface OutlineSectionProps extends /* @vue-ignore */ Omit<HTMLAttributes, 'title'> {
	title: string;
}

/** Vueの`autocomplete`の型は組み合わせが多すぎて、`Omit`すると型検査が失敗するので、文字列にする。 */
interface Autocomplete {
	autocomplete?: string;
}

/** `class`は外側に、ほかの属性は`<input>`に渡す。値は`v-model`。 */
export interface TextInputProps
	extends /* @vue-ignore */ Omit<InputHTMLAttributes, 'value' | 'autocomplete'>,
		/* @vue-ignore */ Autocomplete {
	label: string;
	/** 直し方を書いた1文。渡すとエラーの表示になる。 */
	error?: string;
}
