import { curlEveryString } from '../utils/curly-apostrophes.mjs';
// Everything on /uses: sections, the photos each one is built around, and the gear in them.
// descHtml/introHtml/nameHtml are trusted HTML from this file; their links carry
// data-text-link, which uses.astro turns into the TEXT_LINK style. {runningContainers}
// is filled from the now-feed snapshot. `pin` is where the thing sits in its block's
// photo, in % of its width and height; pinned items are numbered in list order through
// the whole section.

export interface UsesItem {
	name: string;
	nameHtml?: string;
	url: string;
	descHtml: string;
	pin?: [number, number];
}

/** The part of a picture to show: its top left corner as a share of the picture's width
 * and height, how much it's blown up, and the shape (width / height) of the window. */
export interface Crop {
	x: number;
	y: number;
	zoom: number;
	aspect: number;
}

export interface UsesPhoto {
	src: string;
	width: number;
	height: number;
	alt: string;
	/** A tall photo stays beside its list on wide screens; the others run full width above it */
	tall: boolean;
	crop?: Crop;
	phoneCrop?: Crop;
}

export interface UsesBlock {
	photo?: UsesPhoto;
	groups: { name: string; items: UsesItem[] }[];
}

export interface UsesSection {
	slug: string;
	name: string;
	introHtml: string;
	blocks: UsesBlock[];
}

/** The jump list under the title, in the words people ask with. Each id is an entry's. */
export const USES_JUMPS: { label: string; id: string }[] = [
	{ label: 'Laptop', id: 'desk-two-14-macbook-pros' },
	{ label: 'Monitors', id: 'desk-monitors' },
	{ label: 'Keyboard', id: 'desk-custom-vortex-pok3r' },
	{ label: 'Mouse', id: 'desk-razer-deathadder-chroma' },
	{ label: 'Mic', id: 'desk-elgato-wave-3' },
	{ label: 'Webcam', id: 'desk-obsbot-tiny-2' },
	{ label: 'Camera', id: 'recording-sony-zv-e10' },
	{ label: 'Lights', id: 'desk-elgato-key-lights-x2' },
	{ label: 'Servers', id: 'homelab-prxbox1-dell-poweredge-r730' },
	{ label: 'Network', id: 'homelab-unifi-cloud-gateway-ultra' },
	{ label: 'Smart home', id: 'smart-home' },
	{ label: 'Terminal', id: 'dev-tools-ghostty' },
];

export const USES_SECTIONS: UsesSection[] = curlEveryString([
	{
		slug: 'desk',
		name: 'My desk',
		introHtml: '',
		blocks: [
			{
				photo: {
					src: '/images/uses/desk-2026.webp',
					width: 1920,
					height: 1080,
					alt: "Joe Karlsson's standing desk with two monitors, a laptop on a stand, a mic on a boom arm, a key light above the monitors, and warm LED backlighting",
					tall: false,
					crop: {
						x: 0,
						y: 0.04,
						zoom: 1,
						aspect: 1.92,
					},
					phoneCrop: {
						x: 0.1,
						y: 0.08,
						zoom: 1.25,
						aspect: 1.55,
					},
				},
				groups: [
					{
						name: 'Screens and computers',
						items: [
							{
								name: 'Two 14" MacBook Pros',
								url: 'https://www.apple.com/macbook-pro/',
								descHtml:
									'an M5 Max for work (18-core CPU, 32-core GPU, 36 GB of memory, 2 TB SSD) and an M5 Pro with 24 GB for everything personal. The Max has plenty of headroom for containers, multiple IDEs and local AI models.',
								pin: [21, 71],
							},
							{
								name: 'Monitors',
								url: '',
								descHtml:
									'<a href="https://www.amazon.com/Lenovo-ThinkVision-P27h-10-LED-Monitor/dp/B071DK1TW8" target="_blank" rel="noopener noreferrer" data-text-link >ThinkVision P27h-10</a> 27" QHD (right) + an HP monitor (left). If I were buying today, I\'d go ultrawide.',
								pin: [41, 43],
							},
							{
								name: 'Ergotron LX Dual Monitor Arm',
								url: 'https://www.ergotron.com/en-us/products/product-details/45-245',
								descHtml:
									"lets me reposition monitors based on what I'm working on and frees up desk space for hardware projects.",
								pin: [52, 55],
							},
							{
								name: 'Standing Desk',
								url: '',
								descHtml:
									'custom-built IKEA desktop on industrial black steel legs, with a Luna Standing Desk Stool.',
								pin: [78, 85],
							},
							{
								name: 'Anker Prime TB5 Dock',
								url: 'https://www.amazon.com/dp/B0DSVVJXK5',
								descHtml:
									'14-in-1 Thunderbolt 5 dock. It replaced my Dell Universal Dock, and I use it at both my main desk and the recording station: one cable and the laptop is plugged into everything.',
							},
							{
								name: 'ACASIS 16-port USB hub',
								url: 'https://www.amazon.com/dp/B0G13RQ2SZ',
								descHtml: 'powered 10 Gbps hub with 8 USB-A and 8 USB-C ports.',
							},
						],
					},
					{
						name: 'Webcam, mic and lights',
						items: [
							{
								name: 'OBSBOT Tiny 2',
								url: 'https://www.obsbot.com/obsbot-tiny-2',
								descHtml:
									"4K webcam with gesture control and auto-tracking. It replaced my Sony A6600 for Zoom calls and recordings because it's a much simpler setup.",
								pin: [52, 29],
							},
							{
								name: 'Elgato Wave:3',
								url: 'https://www.elgato.com/us/en/p/wave-3-black',
								descHtml:
									'USB condenser mic, managed through <a href="https://www.elgato.com/us/en/s/wave-link" target="_blank" rel="noopener noreferrer" data-text-link >Wave Link</a> for mixing. It replaced my Blue Yeti and sounds much better.',
								pin: [69, 58],
							},
							{
								name: 'Elgato Key Lights (x2)',
								url: '',
								descHtml: 'key and fill light for calls at my desk.',
								nameHtml:
									'<a href="https://www.amazon.com/gp/product/B07L755X9G" target="_blank" rel="noopener noreferrer" data-text-link >Elgato Key Lights</a> (x2)',
								pin: [32, 14],
							},
							{
								name: 'Sony MDR7506',
								url: 'https://www.amazon.com/Sony-MDR7506-Professional-Diaphragm-Headphone/dp/B000AJIF4E',
								descHtml:
									"studio headphones with upgraded velvet pads. They're cheap, comfortable and sound great.",
								pin: [18, 91],
							},
							{
								name: 'Philips Hue Play',
								url: 'https://www.bestbuy.com/site/philips-hue-play-white-color-ambiance-smart-led-bar-light-2-pack-multicolor/6298635.p',
								descHtml: 'White & Color Ambiance LED Bar Lights (2-Pack) for desk backlighting.',
							},
						],
					},
				],
			},
			{
				photo: {
					src: '/images/uses/desk-2026-keyboard.webp',
					width: 1920,
					height: 1080,
					alt: "Close-up of Joe's desk in pink backlight: a 60% keyboard with retro grey and cream keycaps in a walnut case, a walnut wrist rest, a white trackpad and a black Razer mouse on a long desk mat, and a shelf above holding a game controller, a WiiM Pro with a Home Assistant voice puck on top, an Anker charging stand, a Stream Deck and an Aranet4 reading 608",
					tall: false,
					crop: {
						x: 0,
						y: 0,
						zoom: 1,
						aspect: 1.92,
					},
				},
				groups: [
					{
						name: 'Keyboards and mouse',
						items: [
							{
								name: 'Custom Vortex POK3R',
								url: 'https://vortexgear.store/products/the-new-pok3r-rgb',
								descHtml:
									"wood case, Cherry MX Blue switches, custom keycap set from WASD Keyboards. I like clicky switches - Blues are the loudest and clickiest. I'd recommend Clears as a good starter switch.",
								pin: [43, 58],
							},
							{
								name: 'Vortexgear Race 3',
								url: 'https://www.amazon.com/gp/product/B072LZ2YRM',
								descHtml: 'with Cherry MX Clear switches.',
							},
							{
								name: 'Razer DeathAdder Chroma',
								url: 'https://www.razer.com/pc/gaming-mice/deathadder-line',
								descHtml:
									"wired, so there are no batteries to replace, and it's been rock solid for years. I'm not a gamer, but I map the extra buttons to different functions.",
								pin: [89, 62],
							},
							{
								name: 'Apple Magic Trackpad 2',
								url: 'https://www.apple.com/shop/product/MK2C3LL/A/magic-trackpad',
								descHtml: 'for swipe and pinch controls.',
								pin: [74, 67],
							},
							{
								name: 'Razer Goliathus Extended Chroma',
								url: 'https://www.razer.com/gaming-mouse-mats/razer-goliathus-extended-chroma',
								descHtml:
									"mousepad with RGB backlighting. It's a total luxury: I just like how the LEDs look. If it dies, I'll replace it with a regular mat.",
								pin: [14, 72],
							},
						],
					},
					{
						name: 'Around the desk',
						items: [
							{
								name: 'Elgato Stream Deck',
								url: 'https://www.elgato.com/en/gaming/stream-deck',
								descHtml:
									'I use this more for productivity shortcuts than streaming. Muting and unmuting Zoom and triggering Home Assistant scenes from my desk.',
								pin: [64, 15],
							},
							{
								name: 'Aranet4',
								url: 'https://www.amazon.com/dp/B07YY7BH2W',
								descHtml:
									"CO2 monitor on my desk. When the number climbs, I start getting foggy, so it's my cue to open a window or take a break.",
								pin: [79, 10],
							},
							{
								name: 'WiiM Pro',
								url: 'https://www.amazon.com/dp/B0BJDY6D1W',
								descHtml:
									"plays music in my office. It's cheaper than Sonos or Bose multi-room systems, and it plays through Lyrion Music Server with the rest of my speakers.",
								pin: [34, 21],
							},
							{
								name: 'Home Assistant Voice Preview Edition',
								url: 'https://www.home-assistant.io/voice-pe/',
								descHtml:
									'I swapped out all of my Amazon Alexas for these. Voice processing runs on my own hardware. I wrote about <a href="/blog/i-replaced-my-smart-home-with-a-dumber-home-but-at-least-its-private/" data-text-link >what it\'s like replacing Alexa</a>.',
								pin: [31, 9],
							},
							{
								name: 'Bamboo dual monitor stand',
								url: 'https://www.amazon.com/dp/B07H8PXWRW',
								descHtml:
									'42" bamboo riser under the monitors. The shelf holds everything in the top half of this photo.',
								pin: [90, 24],
							},
							{
								name: 'Mug warmer',
								url: 'https://www.amazon.com/dp/B07S7DDY6S',
								descHtml: 'a warming plate with a 14 oz ceramic mug.',
							},
						],
					},
				],
			},
		],
	},
	{
		slug: 'recording',
		name: 'Recording',
		introHtml:
			'I built a mini recording studio in a corner of my office. It\'s a second, fully separate setup from my main desk, so I can walk over, plug in one cable, and start recording without tearing anything down. The <a href="/blog/recording-setup-tour/" data-text-link>full tour</a> covers the lighting, the Home Assistant recording mode and what it all cost.',
		blocks: [
			{
				photo: {
					src: '/images/blog/recording-setup-tour/nook-wide.webp',
					width: 1600,
					height: 900,
					alt: "Joe's recording nook from the corner: a spotlight on a tripod in front, a 3D printer on a shelf, an orange mesh chair, and a standing desk with a green cutting mat, a mic, a lit softbox and a camera behind a teleprompter",
					tall: false,
					crop: {
						x: 0,
						y: 0.03,
						zoom: 1,
						aspect: 1.92,
					},
				},
				groups: [
					{
						name: 'The studio',
						items: [
							{
								name: 'Sony ZV-E10',
								url: 'https://www.amazon.com/dp/B0CRZBWVRN',
								descHtml:
									'mirrorless camera with the 16-50mm kit lens, and the main camera in the studio. It feeds the Mac through an <a href="https://www.amazon.com/dp/B07K3FN5MR" target="_blank" rel="noopener noreferrer" data-text-link >Elgato Cam Link 4K</a> and runs on wall power through a <a href="https://www.amazon.com/dp/B08BCRSV4H" target="_blank" rel="noopener noreferrer" data-text-link >Kimaru dummy battery</a>, so it never dies halfway through a take.',
								pin: [90, 57],
							},
							{
								name: 'Elgato Prompter',
								url: 'https://www.amazon.com/dp/B0CH3P9K1X',
								descHtml:
									'teleprompter with a built-in screen. The camera sits behind the glass, so I can read a script and still look into the lens.',
								pin: [82, 45],
							},
							{
								name: 'Elgato Wave:3 MK.2',
								url: 'https://www.elgato.com/us/en/p/wave-3',
								descHtml:
									'the recording desk’s mic. It shows up in the same Wave Link setup as the Wave:3 at my main desk, so the audio chain is the same at either one.',
								pin: [59, 38],
							},
							{
								name: 'Elgato Wave Low Profile Mic Arm (x2)',
								url: '',
								descHtml:
									'one holds the mic in an <a href="https://www.amazon.com/dp/B088P2WK3B" target="_blank" rel="noopener noreferrer" data-text-link >Elgato Wave Shock Mount</a>, the other holds the camera and prompter. That\'s asking a lot of a mic arm: it sags a little, and I readjust it now and then.',
								nameHtml:
									'<a href="https://www.amazon.com/dp/B097376LKF" target="_blank" rel="noopener noreferrer" data-text-link >Elgato Wave Low Profile Mic Arm</a> (x2)',
								pin: [70, 69],
							},
							{
								name: 'NEEWER NS4S Softbox + SMALLRIG Light Stand',
								url: '',
								descHtml:
									'my key light, soft and even on my face. The stand folds down small and is easy to move when I reposition the camera. An <a href="https://www.amazon.com/dp/B0FBGYRDLW" target="_blank" rel="noopener noreferrer" data-text-link >orange mushroom floor lamp</a> sits in the background because it looks good on camera.',
								nameHtml:
									'<a href="https://www.amazon.com/dp/B0CJM6G7JR" target="_blank" rel="noopener noreferrer" data-text-link >NEEWER NS4S Softbox</a> + <a href="https://www.amazon.com/dp/B0FMKF8PXJ" target="_blank" rel="noopener noreferrer" data-text-link >SMALLRIG Light Stand</a>',
								pin: [64, 24],
							},
							{
								name: 'NEEWER FL20 Spotlight',
								url: 'https://www.amazon.com/dp/B0H38M1N96',
								descHtml:
									'a zoomable LED spotlight on a lightweight tripod. With a colored gel on it, I move it around to throw a hard pool of orange on the wall behind me.',
								pin: [16, 57],
							},
							{
								name: 'FLEXISPOT E6 MAX',
								url: 'https://www.amazon.com/dp/B0HCNVWH1D',
								descHtml:
									'48x24 acacia standing desk on casters. The camera, prompter and mic all clamp to it, so when I roll the desk, the shot comes with it.',
								pin: [57, 84],
							},
							{
								name: 'WORKLION cutting mat',
								url: 'https://www.amazon.com/dp/B08Y5R5K5J',
								descHtml:
									'24x36 self-healing mat that covers the desk and doubles as a work surface for crafts and hardware projects.',
								pin: [62, 58],
							},
							{
								name: 'HON Ignition 2.0',
								url: 'https://www.amazon.com/dp/B0FPXPQJBT',
								descHtml:
									"mesh chair, and it's serviceable. I mostly sit in it to record. I've worked at a standing desk for about 15 years and I'd rather lean on a stool, but sometimes it's nice to sit down.",
								pin: [46, 40],
							},
							{
								name: 'Original Prusa i3 MK3S',
								url: 'https://www.prusa3d.com/',
								descHtml:
									'my 3D printer. It lives on a shelf in the recording corner and runs through OctoPrint, so it shows up in Home Assistant like everything else. Recording mode turns it on for its LEDs, which look good glowing behind me on camera.',
								pin: [39, 33],
							},
							{
								name: 'Sengled Smart Plugs',
								url: 'https://www.amazon.com/dp/B092DBFFBY',
								descHtml:
									'smart plugs with energy monitoring. Everything on the recording desk runs off one of them, so Home Assistant powers the whole rig on and off with recording mode.',
							},
						],
					},
					{
						name: 'Recording software',
						items: [
							{
								name: 'FollowSpot',
								url: '/work/followspot/',
								descHtml:
									"the teleprompter I built, because I can't memorize lines. It listens with a local Whisper model and follows my voice through flubs, skips and ad-libs.",
							},
							{
								name: 'Screencast Director',
								url: '/work/screencast-director/',
								descHtml:
									'the screen recorder I built to replace Camtasia, because editing is my least favorite part. It cuts the silence, speeds up quiet typing and zooms to my clicks, so I start from a drafted edit. <a href="/blog/screencast-director-screen-recorder/" data-text-link >How it works</a>.',
							},
							{
								name: 'Screen Studio',
								url: 'https://www.screen.studio/',
								descHtml:
									'screen recorder that zooms in where I click and smooths out the cursor. I use this for short social media clips and demo GIFs.',
							},
							{
								name: 'Xnip',
								url: 'https://xnipapp.com/',
								descHtml:
									'screenshot tool with annotations and scrolling capture, which is how I grab full terminal output or long web pages for blog posts.',
							},
						],
					},
				],
			},
		],
	},
	{
		slug: 'homelab',
		name: 'Homelab',
		introHtml:
			'I run a two-node <a href="https://www.proxmox.com/en/proxmox-virtual-environment" target="_blank" rel="noopener noreferrer" data-text-link >Proxmox VE</a> cluster with about 70 self-hosted services. Nearly all of them are immutable LXC containers defined in OpenTofu, so every change goes through <code>tofu apply</code> instead of SSH. The full story is in <a href="/blog/homelab-two-years-later/" data-text-link>my homelab two years later</a> and <a href="/blog/opentofu-proxmox-immutable-homelab/" data-text-link>how I made it immutable with OpenTofu</a>. If you\'re just starting out, read my <a href="/blog/how-to-get-started-building-a-homelab-server/" data-text-link>guide to getting started with a homelab</a>.',
		blocks: [
			{
				photo: {
					src: '/images/uses/rack-2026.webp',
					width: 999,
					height: 1777,
					alt: 'Full StarTech server rack in the attic, top to bottom: MikroTik and UniFi switches, a UniFi Cloud Gateway, a Synology NAS on a shelf, both Dell R730 servers and two CyberPower UPS units',
					tall: true,
				},
				groups: [
					{
						name: 'In the rack',
						items: [
							{
								name: 'StarTech 25U rack',
								url: 'https://www.amazon.com/dp/B00O6GNLQE',
								descHtml:
									"the open-frame rack in my attic that holds all of it. I didn't know 19 inches was a standard width until I was measuring my R730s with a tape measure.",
								pin: [83, 16],
							},
							{
								name: 'prxbox1 - Dell PowerEdge R730',
								url: '',
								descHtml:
									'2x Intel Xeon E5-2698 v4 (80 threads), 128 GB DDR4 ECC, <a href="https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/quadro-product-literature/quadro-rtx-4000-datasheet.pdf" target="_blank" rel="noopener noreferrer" data-text-link >NVIDIA Quadro RTX 4000</a> (8 GB). The infrastructure node: Home Assistant, networking, monitoring and media automation. Its GPU watches the security cameras with Frigate and turns speech into text with Whisper.',
								nameHtml:
									'prxbox1 - <a href="https://www.dell.com/support/manuals/en-us/poweredge-r730/r730_ompublication/technical-specifications?guid=guid-c32a42e1-fbc4-4dfe-983d-df4d34ff1e17&lang=en-us" target="_blank" rel="noopener noreferrer" data-text-link >Dell PowerEdge R730</a>',
								pin: [72, 59],
							},
							{
								name: 'prxbox2 - Dell PowerEdge R730',
								url: '',
								descHtml:
									'126 GB RAM, <a href="https://www.nvidia.com/en-us/design-visualization/rtx-a4000/" target="_blank" rel="noopener noreferrer" data-text-link >NVIDIA RTX A4000</a> (16 GB). The GPU node: Plex, Immich, transcoding and local LLMs. I wrote about <a href="/blog/proxmox-gpu-passthrough-multi-service/" data-text-link >sharing one GPU across multiple services</a>.',
								nameHtml:
									'prxbox2 - <a href="https://www.dell.com/support/manuals/en-us/poweredge-r730/r730_ompublication/technical-specifications?guid=guid-c32a42e1-fbc4-4dfe-983d-df4d34ff1e17&lang=en-us" target="_blank" rel="noopener noreferrer" data-text-link >Dell PowerEdge R730</a>',
								pin: [72, 66],
							},
							{
								name: '2x CyberPower OR1500PFCRT2U',
								url: 'https://www.cyberpowersystems.com/product/ups/pfc-sinewave/or1500pfcrt2u/',
								descHtml:
									'rack UPSes, monitored with NUT so the cluster shuts down cleanly when the power goes out.',
								pin: [72, 78],
							},
							{
								name: 'Synology DS418play',
								url: 'https://www.synology.com/en-global/products/DS418play',
								descHtml:
									"my first piece of homelab gear, and it's been rock steady for years. I picked it because it was easy to use, and I love how intuitive the interface is. It won't scale very far, but it's a great place to start self-hosting. These days its 4 bays hold my media, photos, documents and backups, shared with the containers over NFS.",
								pin: [42, 35],
							},
							{
								name: 'Shelves, cable duct and power',
								url: '',
								descHtml:
									'a <a href="https://www.amazon.com/dp/B003AVPV0U" target="_blank" rel="noopener noreferrer" data-text-link >StarTech sliding shelf</a> for the Synology, two <a href="https://www.amazon.com/dp/B084CZCGFP" target="_blank" rel="noopener noreferrer" data-text-link >Pyle vented shelves</a> for the gear that isn\'t rack-mount, a <a href="https://www.amazon.com/dp/B0DP471KGS" target="_blank" rel="noopener noreferrer" data-text-link >Tecmojo wire duct</a> above the switches and a StarTech 8-outlet PDU (RKPW081915) at the top.',
								pin: [70, 44],
							},
							{
								name: 'DUO20 rack mount studs',
								url: 'https://www.amazon.com/dp/B0CKB8MHMD',
								descHtml:
									'replacements for the cage nuts and screws that came with the rack, and way easier to use.',
							},
							{
								name: 'Brother P-touch CUBE Plus',
								url: 'https://www.amazon.com/dp/B07HB8LNSY',
								descHtml:
									'Bluetooth label printer (PT-P710BT) that I run from my phone. Every cable in my rack is labeled with it. I love it.',
							},
						],
					},
					{
						name: 'Network',
						items: [
							{
								name: 'UniFi Cloud Gateway Ultra',
								url: 'https://store.ui.com/us/en/products/ucg-ultra',
								descHtml:
									'router and firewall across 4 VLANs (Default, Guest, IoT, Cameras). IoT and cameras stay isolated.',
								pin: [44, 27],
							},
							{
								name: 'MikroTik CRS317',
								url: 'https://mikrotik.com/product/crs317_1g_16s_rm',
								descHtml:
									"10G backbone switch, 20 Gbps to each server. I picked it because it's very capable and has room to grow. If I did it over, I'd get a UniFi 10G switch with PoE.",
								pin: [72, 21],
							},
							{
								name: 'UniFi US24',
								url: '',
								descHtml: "24-port 1G switch for everything that doesn't need 10G.",
								pin: [32, 23],
							},
							{
								name: '2x UniFi U7 Pro + U7 Pro XG',
								url: '',
								descHtml: 'WiFi 7 access points.',
								nameHtml:
									'2x <a href="https://store.ui.com/us/en/products/u7-pro" target="_blank" rel="noopener noreferrer" data-text-link >UniFi U7 Pro</a> + <a href="https://store.ui.com/us/en/products/u7-pro-xg" target="_blank" rel="noopener noreferrer" data-text-link >U7 Pro XG</a>',
							},
							{
								name: 'Networking between them',
								url: '',
								descHtml:
									'<a href="https://www.intel.com/content/www/us/en/products/sku/83964/intel-ethernet-converged-network-adapter-x710da2/specifications.html" target="_blank" rel="noopener noreferrer" data-text-link >Intel X710</a> 10 Gb SFP+ NICs in 2x10G LACP bonds on each host, and a Raspberry Pi as the QDevice tiebreaker vote for the cluster.',
							},
							{
								name: 'AdGuard Home',
								url: 'https://adguard.com/en/adguard-home/overview.html',
								descHtml:
									'DNS-level ad blocking, with a primary container and a replica on a Pi kept in sync.',
							},
							{
								name: 'Nginx Proxy Manager + CrowdSec',
								url: '',
								descHtml: 'reverse proxy with SSL, so every service gets a clean local domain.',
								nameHtml:
									'<a href="https://nginxproxymanager.com/" target="_blank" rel="noopener noreferrer" data-text-link >Nginx Proxy Manager</a> + <a href="https://www.crowdsec.net/" target="_blank" rel="noopener noreferrer" data-text-link >CrowdSec</a>',
							},
							{
								name: 'Tailscale',
								url: 'https://tailscale.com/',
								descHtml: 'mesh VPN for accessing homelab remotely.',
							},
						],
					},
				],
			},
			{
				groups: [
					{
						name: 'What runs on it (about 70 services)',
						items: [
							{
								name: 'Immich',
								url: 'https://immich.app/',
								descHtml: 'replaced Google Photos, with face and object detection on my own GPU.',
							},
							{
								name: 'Postiz',
								url: 'https://github.com/gitroomhq/postiz-app',
								descHtml: 'schedules my social posts. It replaced Buffer.',
							},
							{
								name: 'LanguageTool (self-hosted)',
								url: '',
								descHtml:
									'grammar and spell checking that runs on my homelab, so my blog drafts and emails never leave my network.',
								nameHtml:
									'<a href="https://github.com/languagetool-org/languagetool" target="_blank" rel="noopener noreferrer" data-text-link >LanguageTool</a> (self-hosted)',
							},
							{
								name: 'Proxmox Backup Server',
								url: 'https://www.proxmox.com/en/proxmox-backup-server',
								descHtml:
									'daily snapshots of every container and VM, stored on the NAS and synced offsite to <a href="https://www.backblaze.com/cloud-storage" target="_blank" rel="noopener noreferrer" data-text-link >Backblaze B2</a> with rclone.',
							},
							{
								name: 'Media',
								url: '',
								descHtml:
									'<a href="https://www.plex.tv/" target="_blank" rel="noopener noreferrer" data-text-link >Plex</a>, the Arr stack (Sonarr, Radarr, Lidarr, Prowlarr, Bazarr), Tautulli, Tdarr, Kometa, Audiobookshelf and Lyrion Music Server.',
							},
							{
								name: 'Everything else',
								url: '',
								descHtml:
									'Paperless-ngx, Syncthing, Ollama, llama.cpp, LiteLLM, Authentik, Grafana, Prometheus, Loki, Uptime Kuma, Healthchecks, Scrutiny, Plausible Analytics and the server that hosts this site.',
							},
						],
					},
				],
			},
		],
	},
	{
		slug: 'smart-home',
		name: 'Smart home',
		introHtml:
			'My smart home runs on <a href="https://www.home-assistant.io/" target="_blank" rel="noopener noreferrer" data-text-link >Home Assistant</a> with 128 automations, all processed locally on my homelab. I\'ve been running it since 2016, and I wrote up <a href="/blog/best-home-assistant-automations/" data-text-link>my favorite Home Assistant automations</a>, basic to advanced, plus how I keep them from breaking. If you\'re new, start with <a href="/blog/how-to-get-started-with-home-assistant/" data-text-link>getting started with Home Assistant</a>.',
		blocks: [
			{
				photo: {
					src: '/images/blog/best-home-assistant-automations/dashboard-overview.webp',
					width: 1734,
					height: 1035,
					alt: 'The overview dashboard in Home Assistant',
					tall: false,
					crop: {
						x: 0,
						y: 0.17,
						zoom: 1.75,
						aspect: 2.6,
					},
					phoneCrop: {
						x: 0,
						y: 0.17,
						zoom: 3.45,
						aspect: 1.35,
					},
				},
				groups: [
					{
						name: 'What it runs on',
						items: [
							{
								name: 'Zigbee2MQTT',
								url: 'https://github.com/Koenkk/zigbee2mqtt',
								descHtml:
									"29 Zigbee devices on a ConBee II, no proprietary hubs. Zigbee has been rock solid, and it stays up when other things go down. Thread and Matter are promising, but people in the community still find them flaky, so I'm not switching anytime soon.",
							},
							{
								name: 'Home Assistant OS',
								url: 'https://www.home-assistant.io/',
								descHtml: 'running as a VM on Proxmox with a dedicated MariaDB database.',
							},
							{
								name: 'Frigate',
								url: 'https://frigate.video/',
								descHtml:
									'local NVR with person detection and face recognition on a GPU. It drives motion lighting and package detection.',
							},
							{
								name: 'Local voice and AI',
								url: '',
								descHtml:
									'Wyoming faster-whisper on a GPU, Piper for text-to-speech, and Ollama through the AI Task integration, with 4 Voice Preview Edition satellites round the house.',
							},
							{
								name: 'HACS',
								url: 'https://hacs.xyz/',
								descHtml:
									'kept to the few custom integrations that earn it, like <a href="https://github.com/nielsfaber/alarmo" target="_blank" rel="noopener noreferrer" data-text-link >Alarmo</a> and <a href="https://github.com/slashback100/presence_simulation" target="_blank" rel="noopener noreferrer" data-text-link >Presence&nbsp;Simulation</a>.',
							},
							{
								name: 'Lovelace dashboards',
								url: '',
								descHtml:
									'one each for desktop, phone and tablet, built with community cards: <a href="https://github.com/piitaya/lovelace-mushroom" target="_blank" rel="noopener noreferrer" data-text-link >Mushroom Cards</a>, <a href="https://github.com/Clooos/Bubble-Card" target="_blank" rel="noopener noreferrer" data-text-link >Bubble Card</a>, <a href="https://github.com/RomRider/apexcharts-card" target="_blank" rel="noopener noreferrer" data-text-link >ApexCharts Card</a>, <a href="https://github.com/kalkih/mini-media-player" target="_blank" rel="noopener noreferrer" data-text-link >Mini Media Player</a>, <a href="https://github.com/kalkih/mini-graph-card" target="_blank" rel="noopener noreferrer" data-text-link >Mini Graph Card</a>, <a href="https://github.com/custom-cards/button-card" target="_blank" rel="noopener noreferrer" data-text-link >Button Card</a>.',
							},
						],
					},
					{
						name: 'Devices',
						items: [
							{
								name: 'Lighting & climate',
								url: '',
								descHtml:
									'Philips Hue lights on a Hue Bridge Pro, with Hue motion sensors and dimmers; Lutron Aurora dimmers and Zigbee buttons; 2x ecobee3 lite thermostats with room sensors; Levoit humidifier (winter only).',
							},
							{
								name: 'Security & safety',
								url: '',
								descHtml:
									'Reolink video doorbell and floodlight camera; Tapo C210 indoor camera; 4x Aqara leak sensors and a Heiman smoke detector; Zigbee door contacts and an Aqara FP2 presence sensor.',
							},
							{
								name: 'Speakers',
								url: '',
								descHtml:
									'4x Audio Pro A10 MkII speakers running WiiM firmware; a WiiM Mini; multi-room audio through <a href="https://github.com/LMS-Community/slimserver" target="_blank" rel="noopener noreferrer" data-text-link >Lyrion Music Server</a> and Music Assistant.',
							},
							{
								name: 'Odd jobs',
								url: '',
								descHtml:
									'2x Roomba vacuums, a Meross garage door opener, a Hue Play HDMI Sync Box and a Broadlink IR blaster.',
							},
						],
					},
				],
			},
		],
	},
	{
		slug: 'dev-tools',
		name: 'Dev tools',
		introHtml: '',
		blocks: [
			{
				photo: {
					src: '/images/blog/my-development-setup-2026/ghostty-claude-code-splits.webp',
					width: 1920,
					height: 1490,
					alt: 'A Ghostty window split into panes, each running a Claude Code session',
					tall: false,
					crop: {
						x: 0.035,
						y: 0.03,
						zoom: 1.075,
						aspect: 2.5,
					},
					phoneCrop: {
						x: 0.035,
						y: 0.03,
						zoom: 2.6,
						aspect: 1.2,
					},
				},
				groups: [
					{
						name: 'Terminal and editor',
						items: [
							{
								name: 'Claude Code (CLI)',
								url: '',
								descHtml:
									'I use it in the terminal to build this website and run my homelab. It writes the deployment scripts and helps me debug across {runningContainers} containers. I wrote about <a href="/blog/building-a-claude-code-blog-skill-what-i-learned-systematizing-content-creation/" data-text-link >building a Claude Code blog skill</a> for this site.',
								nameHtml:
									'<a href="https://docs.anthropic.com/en/docs/claude-code" target="_blank" rel="noopener noreferrer" data-text-link >Claude Code</a> (CLI)',
							},
							{
								name: 'Ghostty',
								url: 'https://ghostty.org/',
								descHtml:
									'replaced iTerm2. Its whole config is one plain text file in my dotfiles, so every Mac gets the same terminal, and its splits suit running several Claude Code sessions side by side. Plain zsh with <a href="https://starship.rs/" target="_blank" rel="noopener noreferrer" data-text-link>Starship</a> for the prompt. More in <a href="/blog/my-development-setup-2026/" data-text-link>my development setup</a>.',
							},
							{
								name: 'Visual Studio Code',
								url: 'https://code.visualstudio.com/',
								descHtml:
									'still my primary editor. Monokai theme +&nbsp;<a href="https://marketplace.visualstudio.com/items?itemName=vscode-icons-team.vscode-icons" target="_blank" rel="noopener noreferrer" data-text-link ><span class="whitespace-nowrap">vscode-icons</span></a>.',
							},
							{
								name: 'Colima',
								url: 'https://github.com/abiosoft/colima',
								descHtml:
									"runs my local containers. It replaced Docker Desktop: I got tired of Docker's licensing and pricing changes, and Colima is open source and works with the regular docker CLI.",
							},
							{
								name: 'Dotfiles',
								url: 'https://github.com/JoeKarlsson/dotfiles',
								descHtml: 'config files managed with chezmoi.',
							},
						],
					},
					{
						name: 'Mac apps',
						items: [
							{
								name: 'Raycast',
								url: 'https://www.raycast.com/',
								descHtml:
									'replaced Spotlight and Alfred. I use it for clipboard history, snippet expansion, window management scripts, and quick calculations. The extensions ecosystem is what sold me.',
							},
							{
								name: 'Handy',
								url: 'https://handy.computer/',
								descHtml:
									"local speech-to-text that replaced superwhisper. It's open source and runs NVIDIA Parakeet locally, so nothing I say leaves hardware I own.",
							},
							{
								name: 'Notion',
								url: 'https://www.notion.so/',
								descHtml:
									'personal knowledge base, talk prep, and blog drafts. I tried Obsidian but kept coming back to Notion for the database views and sharing.',
							},
							{
								name: 'Magnet',
								url: 'https://apps.apple.com/us/app/magnet/id441258766?mt=12',
								descHtml:
									'keyboard-driven window snapping. I use thirds layout constantly with the dual monitor setup - editor left, terminal right, browser on the second screen.',
							},
							{
								name: '1Password',
								url: 'https://1password.com/',
								descHtml:
									'password manager (+ self-hosted <a href="https://github.com/dani-garcia/vaultwarden" target="_blank" rel="noopener noreferrer" data-text-link >Vaultwarden</a> as backup).',
							},
							{
								name: 'Vorssaint',
								url: 'https://vorssaint.com/',
								descHtml:
									'free, open-source menu bar app that bundles a pile of small macOS utilities into one. I run it on every Mac I own, with only the modules I use.',
							},
							{
								name: 'Hidden Bar',
								url: 'https://github.com/dwarvesf/hidden',
								descHtml:
									"hides menu bar clutter. With Tailscale, 1Password, and a dozen others up there, I'd go insane without it.",
							},
						],
					},
				],
			},
		],
	},
]);
