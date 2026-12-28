import './fonts.js';
import '@carbon/web-components/es/components/button/index.js';
import '@carbon/web-components/es/components/date-picker/index.js';
import '../../src/css/index.css';
import '../../src/css/base.css';
import '../../src/css/carbon_theme.css';
import { initial_theme, opposite } from './theme.js';

const template = document.querySelector<HTMLTemplateElement>('#samples')!;
const partial = document.querySelector<HTMLElement>('[data-testid=partial]')!;
for (const section of document.querySelectorAll('section')) section.append(template.content.cloneNode(true));

let theme = initial_theme();
function apply() {
	document.documentElement.dataset.theme = theme;
	partial.dataset.theme = opposite(theme);
}
apply();
document.querySelector('#toggle')!.addEventListener('click', () => {
	theme = opposite(theme);
	apply();
});
