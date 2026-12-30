import type { ReactNode, Ref } from 'react';
import type { FigureColor } from '../core/types.js';

interface Props {
	label: string;
	/** アプリは緑、音楽はピンクベージュ、文書はブルーグレー。 */
	color?: FigureColor;
	size?: number;
	/** 枠線を外して色面を端まで伸ばす。OSが角を丸める環境で使う。 */
	bleed?: boolean;
	/** 160×160の座標で描く。`fz-icon-object`と`fz-icon-line`を使う。 */
	children: ReactNode;
	ref?: Ref<SVGSVGElement>;
}

export function AppIcon({ label, color = 'green', size = 160, bleed = false, children, ref }: Props) {
	return (
		<svg ref={ref} className="fz-app-icon" viewBox="0 0 160 160" width={size} height={size} role="img" aria-label={label}>
			{bleed ? (
				<rect width="160" height="160" className={`fz-${color}`} />
			) : (
				<rect x="1.5" y="1.5" width="157" height="157" className={`fz-${color} fz-icon-frame`} />
			)}
			{children}
		</svg>
	);
}
