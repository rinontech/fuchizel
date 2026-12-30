/** クラス名をつなぐ。1つもなければ、`class`属性そのものを付けない。 */
export function class_names(...names: readonly (string | false | undefined)[]): string | undefined {
	return names.filter(Boolean).join(' ') || undefined;
}
