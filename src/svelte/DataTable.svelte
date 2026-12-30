<script lang="ts" generics="Row extends object">
	import type { Snippet } from 'svelte';
	import type { Column } from '../core/types.js';

	interface Props {
		/** 表の名前。読み上げに使う。 */
		label: string;
		columns: readonly Column<Row>[];
		rows: readonly Row[];
		rowKey: (row: Row) => string | number;
		/** 選択中や現在の行の鍵。 */
		selected?: string | number;
		/** セルの中身を差し替える。 */
		cell?: Snippet<[row: Row, column: Column<Row>]>;
		class?: string;
	}

	let { label, columns, rows, rowKey, selected, cell, class: extra }: Props = $props();

	function is_selected(row: Row): boolean {
		return selected !== undefined && rowKey(row) === selected;
	}

	function text(row: Row, column: Column<Row>): string {
		const value = column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];
		return String(value ?? '');
	}
</script>

<!-- 狭い画面で横に送れるよう、キーボードでも選べるようにする -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class={['fz-scroll', extra]} role="region" aria-label={label} tabindex="0">
	<table class="fz-table">
		<thead>
			<tr>
				{#each columns as column (column.key)}
					<th scope="col" class={[column.numeric && 'is-number']}>{column.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row (rowKey(row))}
				<tr class={[is_selected(row) && 'is-selected']} aria-current={is_selected(row) ? 'true' : undefined}>
					{#each columns as column (column.key)}
						<td class={[column.numeric && 'is-number']}>
							{#if cell}{@render cell(row, column)}{:else}{text(row, column)}{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
