<script setup lang="ts" generic="Row extends object">
import type { Column } from '../core/types.js';
import { class_attr } from './class_attr.js';
import type { DataTableProps } from './props.js';

defineOptions({ inheritAttrs: false });
const { label, columns, rows, rowKey, selected } = defineProps<DataTableProps<Row>>();
// セルの中身を差し替える
defineSlots<{ cell?(props: { row: Row; column: Column<Row> }): unknown }>();

function is_selected(row: Row): boolean {
	return selected !== undefined && rowKey(row) === selected;
}

function text(row: Row, column: Column<Row>): string {
	const value = column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];
	return String(value ?? '');
}
</script>

<!-- 狭い画面で横に送れるよう、キーボードでも選べるようにする -->
<template>
	<div :class="['fz-scroll', $attrs.class]" role="region" :aria-label="label" tabindex="0">
		<table class="fz-table">
			<thead>
				<tr>
					<th v-for="column in columns" :key="column.key" scope="col" v-bind="class_attr(column.numeric && 'is-number')">
						{{ column.label }}
					</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="row in rows" :key="rowKey(row)" v-bind="class_attr(is_selected(row) && 'is-selected')" :aria-current="is_selected(row) ? 'true' : undefined">
					<td v-for="column in columns" :key="column.key" v-bind="class_attr(column.numeric && 'is-number')">
						<slot v-if="$slots.cell" name="cell" :row="row" :column="column" />
						<template v-else>{{ text(row, column) }}</template>
					</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>
