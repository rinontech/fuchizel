/** 見本の属性はHTMLの名前で書いてあるので、Reactの名前に直す。 */
const names: Record<string, string> = { class: 'className', inputmode: 'inputMode', autocomplete: 'autoComplete' };

export function react_props(source: object): Record<string, unknown> {
	return Object.fromEntries(
		Object.entries(source).map(([name, value]) => (name === 'style' ? [name, style_object(value as string)] : [names[name] ?? name, value]))
	);
}

function style_object(style: string): Record<string, string> {
	return Object.fromEntries(
		style.split(';').map((declaration) => {
			const [name, value] = declaration.split(':');
			return [name!.trim().replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()), value!.trim()];
		})
	);
}
