import type { InjectionKey } from 'vue';

export interface OutlineState {
	/** いまの階層。根は0。 */
	depth: number;
	/** 階層1に使う見出し要素の番号。 */
	readonly first_heading: number;
}

export const outline_key: InjectionKey<OutlineState> = Symbol('fuchizel-outline');
