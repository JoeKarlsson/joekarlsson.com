// A post's diagrams after its first arrive as a sized <img> of their SVG file
// (rehype-inline-diagrams.mjs). Within two screens of view this swaps in the SVG itself,
// as the first is inlined: hover cards, the boil filters, the page's fonts and the
// build-in motion all need it in the page. Only the layout showing (article.css, 640px)
// loads: a hidden <img> never intersects.
import { watchDiagram } from './pause-offscreen-scribbles';

// Parsed as an XML document, not set as HTML: the site's Trusted Types policy blocks
// HTML strings (script-csp.mjs), and nothing in a document that isn't the page loads yet
const svgFile = (img: HTMLImageElement): Promise<Document> =>
	new Promise((resolve, reject) => {
		const request = new XMLHttpRequest();
		request.open('GET', img.src);
		request.responseType = 'document';
		request.overrideMimeType('image/svg+xml');
		request.onload = () =>
			request.status === 200 && request.responseXML?.documentElement.localName === 'svg'
				? resolve(request.responseXML)
				: reject(new Error(`${img.src}: HTTP ${request.status}, not an SVG`));
		request.onerror = () => reject(new Error(`${img.src}: network error`));
		request.send();
	});

// What rehype-inline-diagrams' withLabel does at build: the post's alt as the label, and
// photos held in data-href for pause-offscreen-scribbles
const swapIn = (img: HTMLImageElement, file: Document) => {
	observer.unobserve(img);
	file.querySelectorAll('image[href^="/"]').forEach((image) => {
		image.setAttribute('data-href', image.getAttribute('href')!);
		image.removeAttribute('href');
	});
	const svg = document.importNode(file.documentElement, true) as unknown as SVGSVGElement;
	if (img.alt) svg.setAttribute('aria-label', img.alt);
	img.replaceWith(svg);
	watchDiagram(svg);
};

const loading = new WeakMap<HTMLImageElement, Promise<void>>();
const load = (img: HTMLImageElement) => {
	if (!loading.has(img)) loading.set(img, swapInSvg(img));
	return loading.get(img)!;
};
const swapInSvg = async (img: HTMLImageElement) => {
	observer.unobserve(img);
	const file = await svgFile(img);
	// A phone chart's hover records live in its desktop copy (chart-tips.ts), so that
	// comes too, and both go in together
	const wide = img
		.closest('.diagram-phone')
		?.parentElement?.querySelector<HTMLImageElement>('.diagram-wide > img');
	if (wide && file.querySelector('g[data-tips-from]')) swapIn(wide, await svgFile(wide));
	swapIn(img, file);
};

/** Resolves once the figure's showing layout is SVG: a click that lands before the swap
 * (a jump straight to it) still enlarges the real thing (ImageLightbox.astro). */
export const diagramReady = (figure: Element): Promise<unknown> =>
	Promise.all(
		[...figure.querySelectorAll<HTMLImageElement>(':scope > div > img')]
			.filter((img) => img.getClientRects().length)
			.map(load),
	);

const observer = new IntersectionObserver(
	(entries) => {
		for (const { target, isIntersecting } of entries)
			if (isIntersecting)
				// The <img> stays, so the drawing still shows, without hover cards or motion;
				// reportError puts the failure in the console and the page's error reporting
				load(target as HTMLImageElement).catch(reportError);
	},
	{ rootMargin: '200% 0px' },
);

document
	.querySelectorAll<HTMLImageElement>('.prose .diagram > div > img')
	.forEach((img) => observer.observe(img));
