// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { chartMarks, keyOrder, sourceFigure } from '../src/scripts/chart-tips';

// A diagram figure as rehype-inline-diagrams writes it: the desktop SVG with the records, and a
// phone SVG whose tip group carries only its marks and a data-tips-from marker
function figure(): HTMLElement {
	const el = document.createElement('figure');
	el.className = 'diagram';
	el.innerHTML = `
		<div class="diagram-wide"><svg><g data-tips="Parasite|2019|99.5% not in English&#10;Spotlight|2015|0% not in English" data-langs="a=Korean;e=English">
			<rect x="10" y="10" width="100" height="2" data-minutes="aaa"/><rect x="10" y="12" width="100" height="2" data-minutes="eee"/>
		</g></svg></div>
		<div class="diagram-phone"><svg><g data-tips-from="wide">
			<rect x="5" y="5" width="50" height="1"/><rect x="5" y="6" width="50" height="1"/>
		</g></svg></div>`;
	document.body.append(el);
	return el;
}

describe('chartMarks', () => {
	it('gives a phone layout the desktop copy’s records, languages and minutes, with its own geometry', () => {
		const f = figure();
		const phone = f.querySelector<SVGSVGElement>('.diagram-phone svg')!;
		const [parasite, spotlight] = chartMarks(phone);
		expect(parasite).toMatchObject({
			x: 5,
			y: 5,
			w: 50,
			tip: ['Parasite', '2019', '99.5% not in English'],
			minutes: 'aaa',
		});
		expect(parasite.langs?.get('a')).toBe('Korean');
		expect(spotlight).toMatchObject({
			y: 6,
			tip: ['Spotlight', '2015', '0% not in English'],
			minutes: 'eee',
		});
	});

	it('steps the keyboard through marks with records, left to right then top to bottom', () => {
		const f = figure();
		const wide = f.querySelector<SVGSVGElement>('.diagram-wide svg')!;
		expect(keyOrder(wide).map((m) => m.tip[0])).toEqual(['Parasite', 'Spotlight']);
		const copy = f
			.querySelector<SVGSVGElement>('.diagram-phone svg')!
			.cloneNode(true) as SVGSVGElement;
		expect(keyOrder(copy)).toEqual([]); // cut off from its records: nothing to step through
	});

	it('finds the records for a lightbox copy through the figure it was cloned from', () => {
		const f = figure();
		const copy = f
			.querySelector<SVGSVGElement>('.diagram-phone svg')!
			.cloneNode(true) as SVGSVGElement;
		document.body.append(copy);
		expect(chartMarks(copy)[0].tip).toEqual(['']); // no way back yet
		const linked = f
			.querySelector<SVGSVGElement>('.diagram-phone svg')!
			.cloneNode(true) as SVGSVGElement;
		sourceFigure.set(linked, f);
		expect(chartMarks(linked)[1].tip[0]).toBe('Spotlight');
	});
});
