import type { HTMLAttributes } from 'vue';

export interface TitleBlockProps extends /* @vue-ignore */ HTMLAttributes {
	/** 欄に入れる短い情報。2〜4個。 */
	items: readonly string[];
	/** 面の下端いっぱいに広げる。 */
	full?: boolean;
}

export interface FrameProps extends /* @vue-ignore */ HTMLAttributes {
	/** 右下の角に付ける表題欄。 */
	titleBlock?: readonly string[];
	padded?: boolean;
	/** ほかの面に重なる面だけに使う。 */
	shadow?: boolean;
}
