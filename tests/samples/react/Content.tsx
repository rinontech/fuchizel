import { createElement } from 'react';
import type { ComponentType, ReactNode } from 'react';
import * as components from '../../../src/react/index.js';
import type { Column } from '../../../src/react/index.js';
import type { ComponentNode, Content, Row } from '../samples.js';
import { react_props } from './react_props.js';
import { TextInputSample } from './TextInputSample.js';

// 部品とpropsの組み合わせは、samples.tsの型で確かめてある
const by_name = components as unknown as Record<string, ComponentType<Record<string, unknown>>>;

/** 見本の中身を1つ描く。`map`にそのまま渡せる。 */
export function draw(node: Content, index: number): ReactNode {
	if (typeof node === 'string') return node;
	const children = (node.children ?? []).map(draw);
	if ('tag' in node) return createElement(node.tag, { key: index, ...react_props(node.attributes ?? {}) }, ...children);
	if (node.component === 'TextInput') return <TextInputSample key={index} {...node.props} />;
	return createElement(by_name[node.component]!, { key: index, ...component_props(node) }, ...children);
}

function component_props(node: ComponentNode): Record<string, unknown> {
	if (node.component !== 'DataTable') return react_props(node.props);
	const { rowKey, cell: replace, ...rest } = node.props;
	return {
		...react_props(rest),
		rowKey: (row: Row) => row[rowKey]!,
		cell: replace && ((row: Row, column: Column<Row>) => draw(replace(row, column), 0))
	};
}
