/**
 * 見本ごとのDOMを、1行に1つの要素か文字を書いた、字下げで入れ子を示す文字列にそろえる。
 * ブラウザーの中で動かすので、外の値を参照しない。
 *
 * そろえるもの：属性の順番、`style`の書き方、要素の間の空白、フレームワークが付ける印、`TextInput`の説明文のID。
 * IDは値だけを置き換え、`aria-describedby`が指している関係は残す。
 */
export function normalize(samples: Element[]): { name: string; html: string }[] {
	/** Vue、Astro、Svelteが付ける印。`xmlns`は、SVGの書き方の違いで残ることがある。 */
	const marks = /^(?:data-v-|data-astro-|data-svelte-|xmlns$)/;

	function attributes(element: Element, ids: Map<string, string>): string {
		const found = new Map<string, string>();
		for (const { name, value } of element.attributes) if (!marks.test(name)) found.set(name, value);
		if (found.has('style')) found.set('style', (element as HTMLElement).style.cssText);
		if (found.has('class')) found.set('class', [...element.classList].join(' '));
		if (ids.has(element.id)) found.set('id', ids.get(element.id)!);
		const described_by = found.get('aria-describedby');
		if (described_by !== undefined) found.set('aria-describedby', described_by.split(/\s+/).map((id) => ids.get(id) ?? id).join(' '));
		// 入力の値は、属性に残すかどうかがフレームワークで違う
		if (element instanceof HTMLInputElement) found.set('value', element.value);
		return [...found].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, value]) => ` ${name}=${JSON.stringify(value)}`).join('');
	}

	function lines(node: Node, ids: Map<string, string>, indent: string): string[] {
		if (node instanceof Text) {
			// コードの空白は、そのまま比べる
			const text = node.parentElement!.closest('pre') ? node.data : node.data.replace(/\s+/g, ' ').trim();
			return text === '' ? [] : [indent + JSON.stringify(text)];
		}
		if (!(node instanceof Element)) return [];
		const children = [...node.childNodes].flatMap((child) => lines(child, ids, `${indent}\t`));
		// 名前がSVGと同じでも、HTMLの要素として作られたものは図にならない
		const name = node.closest('svg') && !(node instanceof SVGElement) ? `html:${node.localName}` : node.localName;
		return [`${indent}<${name}${attributes(node, ids)}>`, ...children];
	}

	return samples.map((sample) => {
		const copy = sample.cloneNode(true) as Element;
		const comments = document.createTreeWalker(copy, NodeFilter.SHOW_COMMENT);
		const found: Node[] = [];
		while (comments.nextNode()) found.push(comments.currentNode);
		for (const comment of found) comment.parentNode!.removeChild(comment);
		// 分かれた文字を1つにまとめる
		copy.normalize();
		// 写しには入力の値が移らない
		const inputs = copy.querySelectorAll('input');
		sample.querySelectorAll('input').forEach((input, index) => (inputs[index]!.value = input.value));

		const ids = new Map([...copy.querySelectorAll('.fz-field-error[id]')].map((element, index) => [element.id, `error-${index + 1}`]));
		return { name: sample.getAttribute('data-sample')!, html: `${[...copy.childNodes].flatMap((node) => lines(node, ids, '')).join('\n')}\n` };
	});
}
