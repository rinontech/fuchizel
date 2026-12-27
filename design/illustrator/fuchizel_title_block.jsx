// 選んだ物（なければアートボード）の角に、表題欄を付ける。
//@include "lib/fuchizel_data.jsxinc"
//@include "lib/fuchizel_core.jsxinc"

fuchizel.run(function () {
	var doc = fuchizel.require_document();
	var selection = doc.selection;
	var bounds = selection && selection.length && selection.typename !== 'TextRange'
		? fuchizel.outer_bounds(selection)
		: doc.artboards[doc.artboards.getActiveArtboardIndex()].artboardRect;

	var dialog = new Window('dialog', 'Fuchizel 表題欄');
	dialog.alignChildren = 'fill';
	dialog.add('statictext', undefined, '入れる情報（1欄に1つ、2〜4個）');
	var fields = [];
	for (var i = 0; i < 4; i++) {
		var field = dialog.add('edittext', undefined, '');
		field.characters = 24;
		fields.push(field);
	}
	var places = dialog.add('group');
	var right = places.add('radiobutton', undefined, '右下');
	var left = places.add('radiobutton', undefined, '左下');
	var full = places.add('radiobutton', undefined, '下端いっぱい');
	right.value = true;
	var sizes = dialog.add('group');
	sizes.add('statictext', undefined, '文字の大きさ');
	var size = sizes.add('edittext', undefined, '15');
	size.characters = 5;
	sizes.add('statictext', undefined, '枠線の太さ');
	var line = sizes.add('edittext', undefined, String(fuchizel.data.line['line-frame']));
	line.characters = 5;
	var buttons = dialog.add('group');
	buttons.add('button', undefined, 'キャンセル', { name: 'cancel' });
	buttons.add('button', undefined, '付ける', { name: 'ok' });
	if (dialog.show() !== 1) return;

	var items = [];
	for (var j = 0; j < fields.length; j++) {
		if (/\S/.test(fields[j].text)) items.push(fields[j].text);
	}
	if (items.length === 0) throw new Error('情報を1つ以上入れてください。');
	if (!(Number(size.text) > 0) || !(Number(line.text) > 0)) throw new Error('大きさと太さは、0より大きい数字で入れてください。');

	fuchizel.install_roles(doc, 'light');
	fuchizel.title_block(doc, doc.activeLayer, items, {
		size: Number(size.text), line: Number(line.text), corner: left.value ? 'left' : 'right',
		left: bounds[0], right: bounds[2], bottom: bounds[3],
		full_width: full.value ? bounds[2] - bounds[0] : 0
	});
});
