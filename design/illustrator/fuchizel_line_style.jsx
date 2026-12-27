// 選んだ線に、Fuchizelの線の種類を当てる。
//@include "lib/fuchizel_data.jsxinc"
//@include "lib/fuchizel_core.jsxinc"

fuchizel.run(function () {
	var doc = fuchizel.require_document();
	var selection = fuchizel.require_selection(doc);
	var line = fuchizel.data.line;
	var kinds = [
		['外枠', { stroke: 'border-strong', width: line['line-frame'] }],
		['仕切り', { stroke: 'border-strong', width: line['line-divider'] }],
		['案内線', { stroke: 'border-subtle', width: line['line-divider'] }],
		['図版の輪郭', { stroke: 'figure-line', width: line['line-figure'] }],
		['中心線', { stroke: 'figure-line', width: line['line-guide'], dashes: [18, 5, 4, 5] }],
		['寸法線', { stroke: 'dimension-line', width: line['line-guide'] }]
	];

	function collect(items, result) {
		for (var i = 0; i < items.length; i++) {
			if (items[i].typename === 'PathItem') result.push(items[i]);
			else if (items[i].typename === 'GroupItem') collect(items[i].pageItems, result);
			else if (items[i].typename === 'CompoundPathItem') collect(items[i].pathItems, result);
		}
		return result;
	}
	var paths = collect(selection, []);
	if (paths.length === 0) throw new Error('線を1本以上選んでください。');

	var dialog = new Window('dialog', 'Fuchizel 線の種類');
	dialog.alignChildren = 'fill';
	var kind_panel = dialog.add('panel', undefined, '種類');
	kind_panel.alignChildren = 'left';
	var choices = [];
	for (var i = 0; i < kinds.length; i++) choices.push(kind_panel.add('radiobutton', undefined, kinds[i][0]));
	choices[3].value = true;
	var joint = dialog.add('checkbox', undefined, '線のつなぎ目を円で埋める（時計の針の軸など）');
	var row = dialog.add('group');
	row.add('statictext', undefined, '倍率');
	var scale = row.add('edittext', undefined, '1');
	scale.characters = 4;
	var buttons = dialog.add('group');
	buttons.add('button', undefined, 'キャンセル', { name: 'cancel' });
	buttons.add('button', undefined, '当てる', { name: 'ok' });
	if (dialog.show() !== 1) return;
	var factor = Number(scale.text);
	if (!(factor > 0)) throw new Error('倍率は、0より大きい数字で入れてください。');

	fuchizel.install_roles(doc, 'light');
	for (var j = 0; j < kinds.length; j++) {
		if (!choices[j].value) continue;
		var paint = kinds[j][1];
		var dashes = [];
		for (var k = 0; paint.dashes && k < paint.dashes.length; k++) dashes.push(paint.dashes[k] * factor);
		for (var n = 0; n < paths.length; n++) {
			paths[n].stroked = true;
			paths[n].strokeColor = fuchizel.role(doc, paint.stroke);
			paths[n].strokeWidth = paint.width * factor;
			paths[n].strokeCap = StrokeCap.BUTTENDCAP;
			paths[n].strokeJoin = joint.value ? StrokeJoin.ROUNDENDJOIN : StrokeJoin.MITERENDJOIN;
			paths[n].strokeDashes = dashes;
		}
	}
});
