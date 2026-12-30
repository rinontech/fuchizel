/** 条件で付けるクラス。1つもなければ、`class`属性そのものを付けない（`:class`は`class=""`を残す）。`v-bind`で渡す。 */
export function class_attr(...names: readonly unknown[]): { class?: string } {
	const joined = names.filter(Boolean).join(' ');
	return joined ? { class: joined } : {};
}
