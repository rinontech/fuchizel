import { h } from 'vue';
import type { Component, FunctionalComponent, VNodeChild } from 'vue';
import * as components from '../../../src/vue/index.js';
import type { Column } from '../../../src/vue/index.js';
import type { Content, Row } from '../samples.js';
import TextInputSample from './TextInputSample.vue';

// 部品とpropsの組み合わせは、samples.tsの型で確かめてある
const by_name = components as unknown as Record<string, Component>;

/** 見本の中身を1つ描く。属性の名前は、HTMLのままで渡せる。 */
function draw(node: Content, index: number): VNodeChild {
	if (typeof node === 'string') return node;
	const children = () => (node.children ?? []).map(draw);
	if ('tag' in node) return h(node.tag, { key: index, ...node.attributes }, children());
	const slots = node.children && { default: children };
	if (node.component === 'TextInput') return h(TextInputSample, { key: index, ...node.props });
	if (node.component !== 'DataTable') return h(by_name[node.component]!, { key: index, ...node.props }, slots);
	const { rowKey, cell: replace, ...props } = node.props;
	return h(
		by_name.DataTable!,
		{ key: index, ...props, rowKey: (row: Row) => row[rowKey]! },
		replace && { cell: ({ row, column }: { row: Row; column: Column<Row> }) => [draw(replace(row, column), 0)] }
	);
}

export const Contents: FunctionalComponent<{ content: readonly Content[] }> = (props) => props.content.map(draw);
Contents.props = ['content'];
