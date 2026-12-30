import type { ReactNode, Ref } from 'react';
import type { Column } from '../core/types.js';
import { class_names } from './class_names.js';

interface Props<Row> {
	/** 表の名前。読み上げに使う。 */
	label: string;
	columns: readonly Column<Row>[];
	rows: readonly Row[];
	rowKey: (row: Row) => string | number;
	/** 選択中や現在の行の鍵。 */
	selected?: string | number;
	/** セルの中身を差し替える。 */
	cell?: (row: Row, column: Column<Row>) => ReactNode;
	className?: string;
	ref?: Ref<HTMLDivElement>;
}

function text<Row>(row: Row, column: Column<Row>): string {
	const value = column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];
	return String(value ?? '');
}

export function DataTable<Row extends object>({ label, columns, rows, rowKey, selected, cell, className, ref }: Props<Row>) {
	return (
		// 狭い画面で横に送れるよう、キーボードでも選べるようにする
		<div ref={ref} className={class_names('fz-scroll', className)} role="region" aria-label={label} tabIndex={0}>
			<table className="fz-table">
				<thead>
					<tr>
						{columns.map((column) => (
							<th key={column.key} scope="col" className={class_names(column.numeric && 'is-number')}>
								{column.label}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{rows.map((row) => {
						const key = rowKey(row);
						const current = selected !== undefined && key === selected;
						return (
							<tr key={key} className={class_names(current && 'is-selected')} aria-current={current ? 'true' : undefined}>
								{columns.map((column) => (
									<td key={column.key} className={class_names(column.numeric && 'is-number')}>
										{cell ? cell(row, column) : text(row, column)}
									</td>
								))}
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
