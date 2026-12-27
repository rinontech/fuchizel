import { createContext } from 'svelte';

export interface OutlineContext {
	/** いまの階層。根は0。 */
	depth: number;
	/** 階層1に使う見出し要素の番号。 */
	first_heading: number;
}

export const [get_outline, set_outline] = createContext<OutlineContext>();
