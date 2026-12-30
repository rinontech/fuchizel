import { useState } from 'react';
import { TextInput } from '../../../src/react/index.js';
import { input_error } from '../samples.js';
import type { ComponentProps } from '../samples.js';
import { react_props } from './react_props.js';

export function TextInputSample({ value: initial, error, label, ...rest }: ComponentProps['TextInput']) {
	// 書き換えるまでは、見本の値を見せる
	const [edited, setEdited] = useState<string>();
	const value = edited ?? initial ?? '';

	return (
		<TextInput {...react_props(rest)} label={label} value={value} onChange={(event) => setEdited(event.target.value)} error={input_error(value, error)} />
	);
}
