import { useId } from 'react';
import type { ComponentProps } from 'react';

/** `className`は外側に、`ref`とほかの属性は`<input>`に渡す。 */
interface Props extends Omit<ComponentProps<'input'>, 'value' | 'defaultValue' | 'children'> {
	label: string;
	/** `onChange`と組で渡す。最初の値だけを決めるときは、`defaultValue`を使う。 */
	value?: string;
	defaultValue?: string;
	/** 直し方を書いた1文。渡すとエラーの表示になる。 */
	error?: string;
}

export function TextInput({ label, error, className, ...rest }: Props) {
	const error_id = `${useId()}-error`;
	const described_by = [rest['aria-describedby'], error && error_id].filter(Boolean).join(' ') || undefined;
	return (
		<div className={className}>
			<label className="fz-field">
				{label}
				<input type="text" {...rest} className="fz-input" aria-invalid={error ? 'true' : undefined} aria-describedby={described_by} />
			</label>
			{error && (
				<p className="fz-field-error" id={error_id}>
					{error}
				</p>
			)}
		</div>
	);
}
