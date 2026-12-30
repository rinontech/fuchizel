import { useEffect } from 'react';
import { pages } from '../samples.js';
import type { PageName } from '../samples.js';
import { draw } from './Content.js';

export function Page({ page }: { page: PageName }) {
	// 引き継ぎが終わったことを、検査に知らせる
	useEffect(() => {
		document.documentElement.dataset.hydrated = 'true';
	}, []);

	return (
		<main>
			<h1>React</h1>
			{pages[page].map(({ heading, layout, samples }) => (
				<section key={heading}>
					<h2>{heading}</h2>
					<div className={layout}>
						{samples.map(({ name, content, narrow }) => (
							<div key={name} data-sample={name} className={narrow ? 'narrow' : undefined}>
								{content.map(draw)}
							</div>
						))}
					</div>
				</section>
			))}
		</main>
	);
}
