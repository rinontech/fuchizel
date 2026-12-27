// 色、文字スタイル、線、図版のシンボルをまとめた書類を作る。
//@include "lib/fuchizel_data.jsxinc"
//@include "lib/fuchizel_core.jsxinc"

fuchizel.run(function () {
	var theme = confirm('ライトの配色で作りますか？\n「いいえ」を選ぶと、ダークで作ります。', false, 'Fuchizel') ? 'light' : 'dark';
	var width = 1600;
	var height = 1360;
	var doc = fuchizel.new_document(width, height, theme, RulerUnits.Pixels);
	fuchizel.install_palette(doc);
	fuchizel.install_character_styles(doc);
	doc.artboards[0].name = 'library';

	var layers = fuchizel.make_layers(doc, ['background', 'samples']);
	var origin = fuchizel.artboard_origin(doc);
	var x0 = origin.x;
	var y0 = origin.y;
	var layer = layers.samples;
	var heading = { size: 20, leading: 28, weight: 600 };
	var label = { size: 16, leading: 24, weight: 400 };

	fuchizel.rectangle(doc, layers.background, x0, y0, width, height, { fill: 'background' });

	function write(text, x, y, options) {
		return fuchizel.point_text(doc, layer, text, x0 + x, y0 - y, options);
	}

	function draw_colors() {
		var roles = fuchizel.data.roles[theme];
		write('役割の色', 64, 56, heading);
		for (var i = 0; i < roles.length; i++) {
			var x = 64 + Math.floor(i / 10) * 260;
			var y = 104 + (i % 10) * 48;
			fuchizel.frame(doc, layer, x0 + x, y0 - y, 64, 32, 1, roles[i][0]);
			write(roles[i][0], x + 80, y + 4, label);
		}
	}

	function draw_type() {
		var left = 880;
		var top = 104;
		write('文字の型', left, 56, heading);
		var samples = ['heading-01', 'heading-02', 'heading-03', 'body', 'label', 'title-block', 'code', 'display'];
		for (var i = 0; i < samples.length; i++) {
			var style = fuchizel.text_style(samples[i]);
			var sample = style.family === 'code' ? 'const memo = "休憩"; // 0O 1lI' : '道具と音楽をつくる 2026';
			write(style.name, left, top + (style.leading - 24) / 2, label);
			write(style.name === 'display' ? 'ひととき' : sample, left + 160, top, {
				size: style.size, leading: style.leading, weight: style.weight, tracking: style.tracking, code: style.family === 'code'
			});
			top += style.leading + 20;
		}
	}

	function draw_lines() {
		var line = fuchizel.data.line;
		var rows = [
			['外枠', { stroke: 'border-strong', width: line['line-frame'] }],
			['仕切り', { stroke: 'border-strong', width: line['line-divider'] }],
			['案内線', { stroke: 'border-subtle', width: line['line-divider'] }],
			['図版の輪郭', { stroke: 'figure-line', width: line['line-figure'] }],
			['中心線', { stroke: 'figure-line', width: line['line-guide'], dashes: [18, 5, 4, 5] }],
			['寸法線', { stroke: 'dimension-line', width: line['line-guide'] }]
		];
		var top = 688;
		write('線', 64, top - 48, heading);
		fuchizel.rectangle(doc, layer, x0 + 64, y0 - top, 720, rows.length * 40 + 24, { fill: 'figure-object' });
		for (var i = 0; i < rows.length; i++) {
			var y = top + 12 + i * 40;
			fuchizel.point_text(doc, layer, rows[i][0], x0 + 88, y0 - y - 8, { size: 16, leading: 24, weight: 500, color: 'figure-line' });
			var paint = rows[i][1];
			// 見本の地は明るい色で固定なので、ダークの枠線も図版の線の色で示す
			if (theme === 'dark' && paint.stroke !== 'dimension-line') paint.stroke = 'figure-line';
			fuchizel.straight(doc, layer, x0 + 240, y0 - y - 20, x0 + 760, y0 - y - 20, paint);
		}
	}

	function draw_frame() {
		var top = 688;
		write('枠と表題欄', 880, top - 48, heading);
		fuchizel.frame(doc, layer, x0 + 880, y0 - top, 656, 264, fuchizel.data.line['line-frame'], 'layer-01');
		fuchizel.title_block(doc, layer, ['表題欄', '4 / 18'], {
			size: 15, line: fuchizel.data.line['line-frame'], corner: 'right', right: x0 + 1536, bottom: y0 - top - 264
		});
	}

	function draw_symbols() {
		var top = 1064;
		write('図版とアイコンのシンボル', 64, top - 48, heading);
		var x = 64;
		// 図版の線はどちらの配色でも暗いので、色面の上に置く
		fuchizel.rectangle(doc, layer, x0 + 672, y0 - top + 12, 712, 238, { fill: 'figure-slate' });
		for (var i = 0; i < fuchizel.data.figures.length; i++) {
			var source = fuchizel.data.figures[i];
			// 寸法線は、色面の下に置く
			var below = source.name === 'dimension_line';
			if (below) x -= 160 + 48;
			var y = top + (below ? 240 : 0);
			var art = fuchizel.figure(doc, layer, source.name, x0 + x, y0 - y, 1);
			var symbol = doc.symbols.add(art);
			symbol.name = source.name;
			art.remove();
			var item = layer.symbolItems.add(symbol);
			item.position = [x0 + x, y0 - y];
			x += Math.max(source.width, 160) + 48;
		}
	}

	draw_colors();
	draw_type();
	draw_lines();
	draw_frame();
	draw_symbols();
	layers.background.locked = true;
	doc.selection = null;
});
