// バナー、スライド、文書、キャプションパネル、アプリアイコンのひな形を作る。
//@include "lib/fuchizel_data.jsxinc"
//@include "lib/fuchizel_core.jsxinc"

fuchizel.run(function () {
	var MM = 72 / 25.4;
	var LAYERS = ['background', 'figure', 'title_block', 'text'];

	/** 書類を開き、描くのに要るものをまとめて返す。 */
	function start(name, width, height, theme, units) {
		var doc = fuchizel.new_document(width, height, theme, units);
		doc.artboards[0].name = name;
		var origin = fuchizel.artboard_origin(doc);
		return { doc: doc, layers: fuchizel.make_layers(doc, LAYERS), x: origin.x, y: origin.y, width: width, height: height };
	}

	function text(page, contents, x, y, options) {
		return fuchizel.point_text(page.doc, page.layers.text, contents, page.x + x, page.y - y, options);
	}

	function paragraph(page, contents, x, y, width, height, options) {
		return fuchizel.area_text(page.doc, page.layers.text, contents, page.x + x, page.y - y, width, height, options);
	}

	function guide_line(page, x, y1, y2, line) {
		fuchizel.straight(page.doc, page.layers.text, page.x + x, page.y - y1, page.x + x, page.y - y2, { stroke: 'border-subtle', width: line });
	}

	function finish(page) {
		page.layers.background.locked = true;
		page.doc.activeLayer = page.layers.text;
		page.doc.selection = null;
	}

	function banner(theme) {
		var page = start('banner', 1200, 630, theme, RulerUnits.Pixels);
		var doc = page.doc;
		fuchizel.rectangle(doc, page.layers.background, page.x, page.y, 720, 630, { fill: 'figure-green' });
		fuchizel.rectangle(doc, page.layers.background, page.x + 720, page.y, 480, 630, { fill: 'figure-rose' });
		fuchizel.straight(doc, page.layers.background, page.x + 720, page.y, page.x + 720, page.y - 630, { stroke: 'border-strong', width: 3 });
		fuchizel.frame(doc, page.layers.background, page.x, page.y, 1200, 630, 3);
		fuchizel.figure(doc, page.layers.figure, 'figure_clock', page.x + 960 - 113 * 1.7, page.y - 315 + 113 * 1.7, 1.7);
		text(page, '題を入れる', 64, 128, { size: 112, leading: 128, weight: 700, tracking: -36, color: 'figure-line' });
		text(page, '何を知らせるかを\r短く書く', 70, 290, { size: 40, leading: 60, weight: 600, color: 'figure-line' });
		fuchizel.title_block(doc, page.layers.title_block, ['名前', '用件'], { size: 26, line: 3, corner: 'left', left: page.x, bottom: page.y - 630 });
		finish(page);
	}

	function slide(theme) {
		var page = start('slide', 1920, 1080, theme, RulerUnits.Pixels);
		var body = { size: 40, leading: 68, weight: 400 };
		fuchizel.frame(page.doc, page.layers.background, page.x, page.y, 1920, 1080, 4, 'layer-01');
		text(page, 'この1枚で言いたいことを、\r文で書く', 120, 104, { size: 90, leading: 120, weight: 700 });
		text(page, '根拠を短く書く', 120 + 80, 408, { size: 50, leading: 68, weight: 600 });
		text(page, '本文は40px以上。階層は、太さと80pxの字下げで示す', 120 + 80, 484, body);
		guide_line(page, 120 + 20, 408, 552, 2);
		fuchizel.title_block(page.doc, page.layers.title_block, ['資料名', '1 / 18'], { size: 28, line: 4, corner: 'right', right: page.x + 1920, bottom: page.y - 1080 });
		finish(page);
	}

	function a4_document(theme) {
		var width = 210 * MM;
		var height = 297 * MM;
		var margin = 20 * MM;
		var indent = 8 * MM;
		var edge = 10 * MM;
		var page = start('document_a4', width, height, theme, RulerUnits.Millimeters);
		var body = { size: 11, leading: 19, weight: 400 };
		var inner = width - margin * 2;
		fuchizel.rectangle(page.doc, page.layers.background, page.x, page.y, width, height, { fill: 'layer-01' });
		fuchizel.frame(page.doc, page.layers.background, page.x + edge, page.y - edge, width - edge * 2, height - edge * 2, 1.5);
		text(page, '題は内容を言い切る', margin, margin, { size: 20, leading: 28, weight: 700 });
		text(page, '見出しを書く', margin + indent, margin + 40, { size: 13, leading: 20, weight: 600 });
		paragraph(page, '本文は11pt。1行は全角40字までを目安にし、階層は太さと8mmの字下げで示す。', margin + indent, margin + 62, inner - indent, 120, body);
		guide_line(page, margin + indent / 4, margin + 40, margin + 104, 0.75);
		fuchizel.title_block(page.doc, page.layers.title_block, ['文書の名前', '1 / 4'], { size: 9, line: 1.5, corner: 'right', right: page.x + width - edge, bottom: page.y - height + edge });
		finish(page);
	}

	function caption_panel(theme) {
		var width = 210 * MM;
		var height = 148 * MM;
		var pad = 14 * MM;
		var indent = 8 * MM;
		var page = start('caption_panel_a5', width, height, theme, RulerUnits.Millimeters);
		fuchizel.frame(page.doc, page.layers.background, page.x, page.y, width, height, 2, 'layer-01');
		text(page, '作品名', pad, pad, { size: 34, leading: 44, weight: 700 });
		text(page, 'English title', pad + indent, pad + 60, { size: 18, leading: 26, weight: 600 });
		paragraph(page, '何を描いたかと、どうつくったかを、1文ずつ書く。全体で120字まで。', pad + indent * 2, pad + 98, width - pad * 2 - indent * 2, 140, { size: 13, leading: 23, weight: 400 });
		guide_line(page, pad + indent / 4, pad + 60, pad + 146, 1);
		guide_line(page, pad + indent + indent / 4, pad + 98, pad + 146, 1);
		fuchizel.title_block(page.doc, page.layers.title_block, ['制作年', '種類', '長さや寸法'], { size: 13, line: 2, left: page.x, bottom: page.y - height, full_width: width });
		finish(page);
	}

	function app_icon(theme) {
		var size = 1024;
		var scale = size / 160;
		var page = start('app_icon', size, size, theme, RulerUnits.Pixels);
		fuchizel.rectangle(page.doc, page.layers.background, page.x, page.y, size, size, { fill: 'figure-green' });
		fuchizel.figure(page.doc, page.layers.figure, 'app_icon_timer', page.x, page.y, scale, true);
		// OSが角を丸める環境へ書き出すときは、このレイヤーを隠す
		page.layers.title_block.name = 'frame';
		fuchizel.frame(page.doc, page.layers.title_block, page.x, page.y, size, size, 3 * scale);
		// 物を収める範囲
		var inset = 26 * scale;
		var safe = page.layers.text.pathItems.rectangle(page.y - inset, page.x + inset, size - inset * 2, size - inset * 2);
		safe.guides = true;
		page.layers.text.name = 'guide';
		finish(page);
	}

	var kinds = [
		['バナー 1200×630px', banner],
		['スライド 1920×1080px', slide],
		['文書 A4', a4_document],
		['キャプションパネル A5横', caption_panel],
		['アプリアイコン 1024×1024px', app_icon]
	];

	var dialog = new Window('dialog', 'Fuchizel ひな形');
	dialog.alignChildren = 'fill';
	var checks = [];
	for (var i = 0; i < kinds.length; i++) checks.push(dialog.add('checkbox', undefined, kinds[i][0]));
	checks[0].value = true;
	var row = dialog.add('group');
	var light = row.add('radiobutton', undefined, 'ライト');
	row.add('radiobutton', undefined, 'ダーク');
	light.value = true;
	var buttons = dialog.add('group');
	buttons.add('button', undefined, 'キャンセル', { name: 'cancel' });
	buttons.add('button', undefined, '作る', { name: 'ok' });
	if (dialog.show() !== 1) return;

	for (var j = 0; j < kinds.length; j++) {
		if (checks[j].value) kinds[j][1](light.value ? 'light' : 'dark');
	}
});
