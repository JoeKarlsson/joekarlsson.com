export const alt =
	"Double NAT next to bridge mode. With double NAT, the ISP's box and your own router both act as routers doing NAT, one inside the other, before traffic reaches your devices. In bridge mode, the ISP's box only passes the connection through, and your router is the only one doing NAT.";

const SIDES = [
	{
		label: 'Double NAT',
		isp: { label: 'ISP box', sub: 'router, doing NAT', kind: 'pink' },
		mine: { label: 'Your router', sub: 'also doing NAT', kind: 'pink' },
	},
	{
		label: 'Bridge mode',
		isp: { label: 'ISP box', sub: 'bridge: passes through' },
		mine: { label: 'Your router', sub: 'the only NAT', kind: 'pink' },
	},
];

function chain(side) {
	return [
		{ label: 'Internet', icon: 'globe' },
		{ icon: 'router', ...side.isp },
		{ logo: 'ubiquiti', ...side.mine },
		{ label: 'Your devices', icon: 'laptop' },
	];
}

const BOX_H = 58;
const BOX_GAP = 34;
const GROUP_H = 34 + 4 * BOX_H + 3 * BOX_GAP + 14;
const TOP = 30;

function drawSide(f, side, x, y, w) {
	f.group({ x, y, w, h: GROUP_H, label: side.label });
	const bx = x + 20;
	const bw = w - 40;
	chain(side).forEach((b, j) => {
		const by = y + 34 + j * (BOX_H + BOX_GAP);
		f.box({ x: bx, y: by, w: bw, h: BOX_H, size: 14, subSize: 13, ...b });
		if (j < 3)
			f.arrow(
				[
					[x + w / 2, by + BOX_H + 3],
					[x + w / 2, by + BOX_H + BOX_GAP - 3],
				],
				{ heads: 'both' },
			);
	});
}

export const desktop = {
	height: TOP + GROUP_H + 44,
	draw(f) {
		SIDES.forEach((side, i) => drawSide(f, side, 16 + i * 312, TOP, 296));
	},
};

export const phone = {
	height: TOP + 2 * (GROUP_H + 28) + 16,
	draw(f) {
		SIDES.forEach((side, i) => drawSide(f, side, 12, TOP + i * (GROUP_H + 28), 336));
	},
};
