// 選んだ物の下か右に、寸法線を引く。
//@include "lib/fuchizel_data.jsxinc"
//@include "lib/fuchizel_core.jsxinc"

fuchizel.run(function () {
	var doc = fuchizel.require_document();
	var bounds = fuchizel.outer_bounds(fuchizel.require_selection(doc));
	var width = bounds[2] - bounds[0];
	var height = bounds[1] - bounds[3];

	function measured(value, unit) {
		return unit === 'mm' ? String(Math.round(value / 72 * 254) / 10) : String(Math.round(value));
	}

	var dialog = new Window('dialog', 'Fuchizel 寸法線');
	dialog.alignChildren = 'fill';
	var sides = dialog.add('group');
	var below = sides.add('radiobutton', undefined, '下（幅）');
	var beside = sides.add('radiobutton', undefined, '右（高さ）');
	below.value = true;
	var units = dialog.add('group');
	var px = units.add('radiobutton', undefined, 'px');
	var mm = units.add('radiobutton', undefined, 'mm');
	px.value = true;
	var labels = dialog.add('group');
	labels.add('statictext', undefined, '文字');
	var label = labels.add('edittext', undefined, measured(width, 'px'));
	label.characters = 16;
	labels.add('statictext', undefined, '倍率');
	var scale = labels.add('edittext', undefined, '1');
	scale.characters = 4;
	function refresh() {
		label.text = measured(beside.value ? height : width, mm.value ? 'mm' : 'px');
	}
	below.onClick = refresh;
	beside.onClick = refresh;
	px.onClick = refresh;
	mm.onClick = refresh;
	var buttons = dialog.add('group');
	buttons.add('button', undefined, 'キャンセル', { name: 'cancel' });
	buttons.add('button', undefined, '引く', { name: 'ok' });
	if (dialog.show() !== 1) return;
	if (!(Number(scale.text) > 0)) throw new Error('倍率は、0より大きい数字で入れてください。');

	fuchizel.install_roles(doc, 'light');
	fuchizel.dimension(doc, doc.activeLayer, {
		left: bounds[0], top: bounds[1], right: bounds[2], bottom: bounds[3],
		side: beside.value ? 'right' : 'below', label: label.text, scale: Number(scale.text)
	});
});
