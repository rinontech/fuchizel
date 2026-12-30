import core from './core.json' with { type: 'json' };

export interface OutlineLevel {
	/** 見出し要素の番号。 */
	heading: number;
	heading_class: string;
	/** 節の外側に付けるクラス。 */
	section_class: string | undefined;
}

/** 階層の規則。深さは1〜3で、`first_heading`は階層1に使う見出し要素の番号。 */
export function outline_level(depth: number, first_heading: number): OutlineLevel {
	if (![1, 2, 3].includes(depth)) throw new Error(core.errors.outline_depth);
	return {
		heading: first_heading + depth - 1,
		heading_class: `fz-heading-${depth}`,
		section_class: depth > 1 ? 'fz-indent' : undefined
	};
}
