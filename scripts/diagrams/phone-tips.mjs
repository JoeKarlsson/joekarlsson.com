// A chart's phone SVG sits next to its desktop SVG in the same <figure> (rehype-inline-diagrams),
// and the hover script (src/scripts/chart-tips.ts) can read a phone tip group's records from the
// desktop group at the same position. So when a phone group repeats its desktop counterpart's
// records, the phone copy drops them and keeps a data-tips-from marker. Repeating them cost the
// Bechdel results post 111 KB and the Babel Strip post 100 KB of HTML.

const OPEN = /<g\b([^>]*?)\sdata-tips="([^"]*)"([^>]*)>/g;
const minutesOf = (marks) => [...marks.matchAll(/ data-minutes="([^"]*)"/g)].map((m) => m[1]);

/**
 * Each tip group of an SVG with its full span: a group may hold nested <g>s (the Bechdel chart
 * colors its dots in sub-groups), so the matching </g> is found by counting depth.
 */
function tipGroups(svg) {
	const groups = [];
	for (const m of svg.matchAll(OPEN)) {
		const bodyStart = m.index + m[0].length;
		const tags = /<g\b|<\/g>/g;
		tags.lastIndex = bodyStart;
		let depth = 1;
		let tag;
		while (depth && (tag = tags.exec(svg))) depth += tag[0] === '</g>' ? -1 : 1;
		if (depth) continue; // unclosed: leave it alone
		groups.push({
			start: m.index,
			end: tag.index + tag[0].length,
			attrs: `${m[1]}${m[3]}`,
			records: m[2],
			marks: svg.slice(bodyStart, tag.index),
		});
	}
	return groups;
}

/**
 * The phone SVG with every tip group that repeats the desktop group at its position replaced by
 * a bare one: no data-tips or data-langs, and no data-minutes when the marks' minutes match the
 * desktop's in order. A group whose records differ is left alone.
 */
export function phoneWithoutRepeatedTips(desktop, phone) {
	const wide = tipGroups(desktop);
	let out = '';
	let at = 0;
	tipGroups(phone).forEach((group, i) => {
		const twin = wide[i];
		if (!twin || twin.records !== group.records) return;
		const sameMinutes = minutesOf(group.marks).join('\n') === minutesOf(twin.marks).join('\n');
		const marks = sameMinutes ? group.marks.replace(/ data-minutes="[^"]*"/g, '') : group.marks;
		const attrs = group.attrs.replace(/\sdata-langs="[^"]*"/, '');
		out += phone.slice(at, group.start) + `<g${attrs} data-tips-from="wide">${marks}</g>`;
		at = group.end;
	});
	return out + phone.slice(at);
}
