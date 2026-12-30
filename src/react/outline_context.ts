import { createContext } from 'react';

export interface OutlineState {
	/** いまの階層。根は0。 */
	depth: number;
	/** 階層1に使う見出し要素の番号。 */
	first_heading: number;
}

/** サーバー側では作れないので、`'use client'`を付けたファイルからだけ読み込む。 */
export const OutlineContext = createContext<OutlineState | null>(null);
