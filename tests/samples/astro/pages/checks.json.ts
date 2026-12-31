// 見本のページに出せないものを、ビルドのときに描いて書き出す。間違った使い方のエラー文と、範囲の印の付き方。検査がこれを読む。
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { CodeBlock, DataTable, Figure, TextInput, OutlineSection } from '../../../../src/astro/index.js';

type Render = Parameters<AstroContainer['renderToString']>;

export async function GET(): Promise<Response> {
	const container = await AstroContainer.create();

	async function message(component: Render[0], props: Record<string, unknown>): Promise<string | null> {
		try {
			await container.renderToString(component, { props });
			return null;
		} catch (error) {
			return (error as Error).message;
		}
	}

	/** ページの`<style>`がある側から渡る印が、`class`を付けた要素に付くか。 */
	async function marked(component: Render[0], props: Record<string, unknown>): Promise<boolean> {
		const html = await container.renderToString(component, { props: { ...props, class: 'mine', 'data-astro-cid-sample': true } });
		return /<div[^>]*data-astro-cid-sample[^>]*class="[^"]*mine/.test(html);
	}

	return Response.json({
		marks: [
			await marked(CodeBlock, { label: 'label', code: 'code' }),
			await marked(DataTable, { label: 'label', columns: [], rows: [], rowKey: () => 0 }),
			await marked(Figure, { label: 'label', width: 1, height: 1 }),
			await marked(TextInput, { label: 'label' })
		],
		level_missing: await message(OutlineSection, { title: 'title' }),
		level_4: await message(OutlineSection, { title: 'title', level: 4 }),
		error_without_id: await message(TextInput, { label: 'label', error: 'error' })
	});
}
