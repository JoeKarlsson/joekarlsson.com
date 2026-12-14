// Joe's art: /art lists every piece, /art/<category>/ one category, /art/<category>/<slug>/
// one piece. Every picture here shows in its own colors, never the site's pink (DECISIONS.md
// 2026-12-13): the colors are the art. Statements are Joe's words; keep them word for word.
import { LEAD_STORY } from './coverage';

export interface ArtLink {
	label: string;
	url: string;
}

export interface ArtFigure {
	src: string;
	alt: string;
	caption: string;
}

export interface ArtCategory {
	slug: string;
	name: string;
	/** One line above the grid */
	line: string;
	/** One short paragraph under the grid, for visitors who don't know the medium */
	about: string;
	links: ArtLink[];
}

export interface ArtPiece {
	slug: string;
	category: string;
	title: string;
	year: number;
	/** Inches, as entered: "11 × 14 in" */
	size?: string;
	/** What it's made of, in Joe's order */
	materials: string[];
	/** The fair class, or the show it was made for: the line under its tile */
	tileNote: string;
	shownAt: { text: string; links?: ArtLink[] }[];
	press?: ArtLink[];
	quote?: { text: string; cite: ArtLink; year: number };
	statement: string[];
	image: { src: string; alt: string };
	references?: ArtFigure[];
	making?: ArtFigure[];
	/** On the wall at a show: the fair, the courthouse, its seed card */
	shown?: ArtFigure[];
	/** Search and share text */
	description: string;
}

export const ART_LINE = 'Things I make with my hands instead of a keyboard.';

export const ART_CATEGORIES: ArtCategory[] = [
	{
		slug: 'crop-art',
		name: 'Crop art',
		line: 'Pictures made entirely of Minnesota seeds, glued down one at a time. It’s a folk art you’ll only find at the Minnesota State Fair.',
		about:
			'Crop art started at the Minnesota State Fair in 1965, and every seed has to be grown in Minnesota. In 1969 Lillian Colton, a hairdresser from Owatonna, won Best of Show with a seed portrait of Richard Nixon, and it’s been portraits, jokes and politics ever since. Close to two million people go to the fair, so a piece on that wall reaches the whole state. For me it’s also time away from the computer, with a toothpick and Elmer’s glue.',
		links: [
			{ label: 'the fair', url: 'https://www.mnstatefair.org/location/crop-art-exhibit/' },
			{
				label: 'Walker Art Center',
				url: 'https://www.walkerart.org/reader/seed-by-seed-crop-art-of-the-minnesota-state-fair/',
			},
			{
				label: 'MPR',
				url: 'https://www.mprnews.org/episode/2022/07/27/crop-art-a-uniquely-minnesotan-tradition',
			},
			{ label: 'cropart.com', url: 'https://www.cropart.com/' },
		],
	},
];

const IMG = '/images/art/crop-art';
const SEEDS_OF_JUSTICE = 'Seeds of Justice, Diana E. Murphy U.S. Courthouse, Minneapolis, 2025';
const SEEDS_OF_JUSTICE_PRESS: ArtLink[] = [
	{
		label: 'Star Tribune',
		url: 'https://www.startribune.com/seeds-of-justice-crop-art-exhibition-at-us-courthouse-in-minneapolis-takes-on-the-law/601321666',
	},
	{
		label: 'Minnesota Lawyer',
		url: 'https://minnlawyer.com/2025/04/02/seeds-of-justice-crop-art-exhibit-mn-court/',
	},
];

/** Newest first: the order of every grid */
export const ART_PIECES: ArtPiece[] = [
	{
		slug: 'geographical-center-of-north-america',
		category: 'crop-art',
		title: 'Geographical Center of North America',
		year: 2026,
		materials: ['Yellow mustard'],
		tileNote: 'Dyed or painted',
		shownAt: [{ text: 'Minnesota State Fair, 2026, dyed or painted seed class (amateur)' }],
		statement: [
			'This piece excavates St. Paul’s audacious sixty-year campaign (1850-1910) to market itself as the geographical center of North America, representing the industrialization of place-identity when cities began manufacturing their significance. Just as agriculture shifted from organic cultivation to industrial production, St. Paul transformed from a naturally positioned river town into a mechanically marketed “center,” applying mass promotion principles to geographical identity itself.',
		],
		image: {
			src: `${IMG}/geographical-center-of-north-america/piece.webp`,
			alt: 'Round seed mosaic of an old St. Paul button: a white North America on a blue globe, ST. PAUL in gold across it and THE CENTER OF NORTH AMERICA around the rim',
		},
		references: [
			{
				src: `${IMG}/geographical-center-of-north-america/button-blue.webp`,
				alt: 'Enamel pinback button: a white North America on a blue globe, ST. PAUL across it, THE CENTER OF NORTH AMERICA around the rim',
				caption: 'The blue enamel button the piece follows.',
			},
			{
				src: `${IMG}/geographical-center-of-north-america/button-gold.webp`,
				alt: 'Gold pinback button reading THE CENTRE OF ST. PAUL NORTH AMERICA over a map',
				caption: 'A gold version, spelled “Centre.”',
			},
			{
				src: `${IMG}/geographical-center-of-north-america/button-red.webp`,
				alt: 'Red and white pinback button reading THE CENTRE OF ST. PAUL NORTH AMERICA over a map of the continent',
				caption: 'A red version of the same slogan.',
			},
		],
		making: [
			{
				src: `${IMG}/geographical-center-of-north-america/painted.webp`,
				alt: 'The round board painted as a guide before any seeds: blue globe, white continent, gold ST. PAUL, black lettering on the gold ring and a red star, with a paint bottle beside it',
				caption: 'August 2025: the board painted as a color guide, before any seeds.',
			},
			{
				src: `${IMG}/geographical-center-of-north-america/seeding.webp`,
				alt: 'Close-up of the globe at an angle, the blue and white now covered in seeds, the gold lines and lettering in seed too',
				caption: 'The seeds going on over the paint.',
			},
			{
				src: `${IMG}/geographical-center-of-north-america/back-seed-list-private.webp`,
				alt: 'Back of the round board, handwritten: Geographical Center of North America, Seeds used: Yellow Mustard, with the fair entry tags',
				caption: 'The back of the board: one seed, yellow mustard, painted.',
			},
		],
		shown: [
			{
				src: `${IMG}/geographical-center-of-north-america/fair-wall.webp`,
				alt: 'The round piece hung on pegboard at the State Fair, with Joe’s entry card and seed card pinned under it',
				caption: 'On the crop art wall at the 2026 State Fair.',
			},
			{
				src: `${IMG}/geographical-center-of-north-america/seed-card-full.webp`,
				alt: 'Seed card held in a hand: Geographical Center of North America, the short statement and a strip of yellow mustard seed',
				caption: 'Its seed card: the short statement and the one seed it uses.',
			},
		],
		description:
			'A round crop art piece of an old St. Paul button claiming the city was the center of North America, made of painted yellow mustard seed.',
	},
	{
		slug: '30th-anniversary-of-fargo',
		category: 'crop-art',
		title: '30th Anniversary of Fargo',
		year: 2026,
		size: '11 × 14 in',
		materials: [
			'Alfalfa',
			'black poppy',
			'blue poppy',
			'canola',
			'corn husk',
			'cranberry',
			'Cream of Wheat',
			'bird’s-foot trefoil',
			'yellow mustard',
			'wild rice',
		],
		tileNote: 'Special occasion',
		shownAt: [{ text: 'Minnesota State Fair, 2026, special occasion class (amateur)' }],
		statement: [
			'Fargo came out in 1996, and it’s had a huge influence on me ever since. The Coen brothers grew up in St. Louis Park, and they built a crime movie out of how Minnesotans actually sound and act: the accents, the politeness, a man scraping his windshield in a frozen parking lot. Thirty years later it still shapes how the rest of the country pictures us, and how we picture ourselves.',
			'The original theatrical poster is folk art too. It’s made to look like a needlepoint sampler, the kind of stitched piece that hangs in a Minnesota kitchen and wins ribbons a few buildings over at the fair, and its tagline is “a homespun murder story.”',
			'For the 30th anniversary I remade that poster in crop art, Minnesota’s other homespun tradition. Where the poster used a needle and thread, I used a toothpick and Elmer’s glue, with seeds grown here. The stitched border became a seed border, the credit line reads “crop art by Minnesota farmers,” and the tagline became “a homegrown classic.” It’s an homage to the poster, and a way to bring the movie back into the folk tradition its poster borrowed from.',
		],
		image: {
			src: `${IMG}/30th-anniversary-of-fargo/piece.webp`,
			alt: 'Seed mosaic in an ornate gold frame remaking the Fargo poster: FARGO in red script, crop art by Minnesota farmers, a homegrown classic 1996-2026, a car and a body in a red coat in the snow inside a patterned border',
		},
		references: [
			{
				src: `${IMG}/30th-anniversary-of-fargo/theatrical-poster.webp`,
				alt: 'The 1996 Fargo theatrical poster, stitched like needlepoint: FARGO in red script, a homespun murder story, a car and a body in a red coat in the snow',
				caption: 'The 1996 theatrical poster, made to look like needlepoint.',
			},
		],
		making: [
			{
				src: `${IMG}/30th-anniversary-of-fargo/design.webp`,
				alt: 'Digital layout of the seed version: the poster redrawn with crop art by Minnesota farmers above the title',
				caption: 'My layout for the seed version, before any seeds.',
			},
			{
				src: `${IMG}/30th-anniversary-of-fargo/sketch.webp`,
				alt: 'The layout drawn in pencil on a bare board: the title, the car and the figure in the snow',
				caption: 'September 2025: the layout drawn on the board in pencil.',
			},
			{
				src: `${IMG}/30th-anniversary-of-fargo/painted.webp`,
				alt: 'The board painted in flat colors as a guide: the red title, the blue and red figure, the border with its corner tiles',
				caption: 'Painted as a color guide, so each seed has a place to go.',
			},
			{
				src: `${IMG}/30th-anniversary-of-fargo/in-progress.webp`,
				alt: 'The Fargo piece partway done on a table: the title and border in seeds, the figure half filled in',
				caption: 'Partway done.',
			},
			{
				src: `${IMG}/30th-anniversary-of-fargo/back-seed-list-private.webp`,
				alt: 'Back of the board with the fair entry tag, a seed legend card and a handwritten list of ten seeds',
				caption: 'The entry tag and seed list on the back.',
			},
		],
		shown: [
			{
				src: `${IMG}/30th-anniversary-of-fargo/fair-wall.webp`,
				alt: 'The Fargo piece in an ornate gold frame on pegboard at the State Fair, with Joe’s entry card and seed card under it',
				caption: 'On the crop art wall at the 2026 State Fair.',
			},
			{
				src: `${IMG}/30th-anniversary-of-fargo/seed-card.webp`,
				alt: 'Seed card titled FARGO 30th Anniversary with a glued sample of each seed: alfalfa, black poppy, blue poppy, canola, corn husk, cranberry, Cream of Wheat, birdsfoot trefoil, yellow mustard and wild rice',
				caption: 'Its seed card, with a sample of every seed in the piece.',
			},
		],
		description:
			'A crop art remake of the 1996 Fargo poster for the film’s 30th anniversary, trading the poster’s needlepoint for Minnesota seeds.',
	},
	{
		slug: 'beware-of-riot-dog',
		category: 'crop-art',
		title: 'Beware of Riot Dog',
		year: 2025,
		size: '11 × 14 in',
		materials: ['Mustard', 'bird’s-foot trefoil', 'canola', 'Cream of Wheat', 'wild rice'],
		tileNote: 'Seeds of Justice',
		shownAt: [{ text: SEEDS_OF_JUSTICE, links: SEEDS_OF_JUSTICE_PRESS }],
		press: [
			{
				label: `${LEAD_STORY.outlet}, ${LEAD_STORY.show}, ${LEAD_STORY.year}`,
				url: LEAD_STORY.url,
			},
		],
		quote: {
			text: LEAD_STORY.quote,
			cite: { label: `${LEAD_STORY.outlet}’s ${LEAD_STORY.show}`, url: LEAD_STORY.url },
			year: LEAD_STORY.year,
		},
		statement: [
			'“Beware of Riot Dog” connects to the themes of Seeds of Justice by intertwining historical warnings and modern acts of protest, symbolizing the timeless struggle for justice. Inspired by Roman Cave Canem mosaics and riot dogs like Negro Matapacos—dogs known for instinctively siding with protesters worldwide throughout history—this piece reflects how nature instinctively sides with collective resistance. Through the Minnesota tradition of crop art, it explores the enduring power of protest, resilience, and the organic alignment of humanity and nature in the pursuit of justice. It reminds viewers that the roots of change are deeply embedded in solidarity, courage, and a shared understanding of right and wrong.',
		],
		image: {
			src: `${IMG}/beware-of-riot-dog/piece.webp`,
			alt: 'Seed mosaic in a black shadow box: a black dog in a red bandana mid-stride on a field of pale seeds, CAVE CANEM above and TUMULTUM below',
		},
		references: [
			{
				src: `${IMG}/beware-of-riot-dog/cave-canem-pompeii.webp`,
				alt: 'Roman floor mosaic of a chained black dog above the words CAVE CANEM, Pompeii',
				caption: 'Cave Canem, House of the Tragic Poet, Pompeii. Where the words come from.',
			},
			{
				src: `${IMG}/beware-of-riot-dog/matapacos-wall.webp`,
				alt: 'White drawing of a running dog with a bandana and the words MUERE PIÑERA on a wall',
				caption: 'Matapacos drawn on a wall in Chile, bandana and all.',
			},
			{
				src: `${IMG}/beware-of-riot-dog/matapacos-mosaic.webp`,
				alt: 'Tile mosaic of the black dog Negro Matapacos',
				caption: 'A street mosaic of Negro Matapacos, Chile.',
			},
		],
		making: [
			{
				src: `${IMG}/beware-of-riot-dog/in-progress.webp`,
				alt: 'The dog half done in seeds on a bare black board, held up in a living room',
				caption: 'January 2025: the dog first, on bare black board, before the background.',
			},
		],
		shown: [
			{
				src: `${IMG}/beware-of-riot-dog/courthouse.webp`,
				alt: 'The framed piece on an easel at the courthouse with its exhibit label',
				caption: 'On an easel at the courthouse, April 2025.',
			},
			{
				src: `${IMG}/beware-of-riot-dog/with-joe.webp`,
				alt: 'Joe in a beanie and yellow sunglasses beside Beware of Riot Dog on its easel at the courthouse',
				caption: 'Me with it at the Seeds of Justice opening, April 2025.',
			},
		],
		description:
			'A crop art riot dog in a red bandana after the Roman Cave Canem mosaics and Chile’s Negro Matapacos, made for the Seeds of Justice show.',
	},
	{
		slug: '60th-anniversary-of-the-sound-of-music',
		category: 'crop-art',
		title: '60th Anniversary of The Sound of Music',
		year: 2025,
		materials: [
			'Mustard',
			'canola',
			'bird’s-foot trefoil',
			'Cream of Wheat',
			'alfalfa',
			'wild rice',
		],
		tileNote: 'Seeds of Justice',
		shownAt: [
			{ text: SEEDS_OF_JUSTICE, links: SEEDS_OF_JUSTICE_PRESS },
			{ text: 'Minnesota State Fair, 2025, special occasion class (amateur)' },
		],
		press: [
			{
				label: 'A State Fair crop art thread on Bluesky',
				url: 'https://bsky.app/profile/stpauligrrrl.bsky.social/post/3lxwxi6mwpc2e',
			},
		],
		statement: [
			'“60th Anniversary of The Sound of Music” highlights the personal defiance of fascism through an iconic cinematic moment, the Captain tearing the Nazi flag in half. This seed mosaic reflects the ever-relevant struggle against authoritarianism, showing how ordinary families confront oppression. Just as justice must be nurtured to thrive, resistance begins in the home, with acts of courage that ripple through generations. By revisiting this scene, the piece serves as both a historical reflection and a call to vigilance, reminding us that standing against fascism is an enduring responsibility.',
		],
		image: {
			src: `${IMG}/60th-anniversary-of-the-sound-of-music/piece.webp`,
			alt: 'Seed mosaic in a wood frame: Captain von Trapp in a gray suit tearing a red, white and black Nazi flag in half, on a black background',
		},
		references: [
			{
				src: `${IMG}/60th-anniversary-of-the-sound-of-music/reference.webp`,
				alt: 'The Captain tearing the flag, cut out from the film on a white background',
				caption: 'The moment from the film, cut out to work from.',
			},
		],
		making: [
			{
				src: `${IMG}/60th-anniversary-of-the-sound-of-music/sketch.webp`,
				alt: 'Black board with a chalk outline of the Captain, only the torn flag filled in with seeds',
				caption: 'The chalk sketch, only the flag in seeds so far.',
			},
			{
				src: `${IMG}/60th-anniversary-of-the-sound-of-music/clamped.webp`,
				alt: 'The finished piece in its wood frame, held by blue clamps on a rug',
				caption: 'Clamped into its frame while the glue dries.',
			},
			{
				src: `${IMG}/60th-anniversary-of-the-sound-of-music/back-seed-list-private.webp`,
				alt: 'Back of the frame with a handwritten seed list (mustard, canola, bird’s eye trefoil, cream of wheat, alfalfa, wild rice), 65th Anniversary of the Sound of Music written beside it, and the fair entry tag taped on',
				caption: 'The seed list and entry tag on the back.',
			},
		],
		shown: [
			{
				src: `${IMG}/60th-anniversary-of-the-sound-of-music/with-joe.webp`,
				alt: 'Joe in a beanie and yellow sunglasses beside the framed Sound of Music piece on its easel at the courthouse',
				caption: 'Me with it at the Seeds of Justice opening, April 2025.',
			},
		],
		description:
			'A crop art Captain von Trapp tearing the Nazi flag in half, for the film’s 60th anniversary and the Seeds of Justice show.',
	},
	{
		slug: 'seeds-of-remembrance',
		category: 'crop-art',
		title: 'Seeds of Remembrance',
		year: 2025,
		materials: [
			'Wild rice',
			'black mustard',
			'alfalfa',
			'millet',
			'wheat berries',
			'flax',
			'groats',
			'yellow lentils',
			'red lentils',
			'brown lentils',
		],
		tileNote: 'Natural colors',
		shownAt: [{ text: 'Minnesota State Fair, 2025, natural colors class (amateur)' }],
		statement: [
			'This piece is a tribute to my beloved cat, who passed away last summer. Created entirely from seeds grown in Minnesota, it symbolizes the deep connection between life, growth, and loss. As I placed each seed, I found myself revisiting memories of companionship and unconditional love, processing the complex feelings of grief and gratitude.',
			'Art has a unique ability to hold space for emotions that words cannot fully capture. The tactile act of creating—selecting, arranging, and shaping—offered me solace and a way to honor my cat’s place in my life. It reminded me that even in loss, there is beauty in remembering.',
			'Life is fleeting and precious. Let this piece be a gentle reminder to cherish those you love, human or animal. When you go home today, take a moment to hug your pet, whisper to them your appreciation, and treasure the time you have together.',
		],
		image: {
			src: `${IMG}/seeds-of-remembrance/piece.webp`,
			alt: 'Seed mosaic of a brown cat lying with its paws out under a big orange sun of lentils',
		},
		making: [
			{
				src: `${IMG}/seeds-of-remembrance/sketch.webp`,
				alt: 'Pencil sketch of a cat lying with its paws out on a white canvas, a pencil beside it',
				caption: 'September 2024: the pencil sketch.',
			},
			{
				src: `${IMG}/seeds-of-remembrance/stage-fur.webp`,
				alt: 'The cat’s dark fur filled in with black seeds on the bare canvas, the whiskers in gold',
				caption: 'The dark fur first, in black seed.',
			},
			{
				src: `${IMG}/seeds-of-remembrance/stage-sky.webp`,
				alt: 'The piece nearly finished: the cat in brown and black seeds, an orange lentil sky and a pale sun, a strip of canvas still bare',
				caption: 'Nearly done: the sky in orange lentils.',
			},
			{
				src: `${IMG}/seeds-of-remembrance/back-seed-list-private.webp`,
				alt: 'Back of the dark wood frame with a handwritten list: Joe Karlsson, 2024, Seeds Used, wild rice, black mustard, alfalfa, millet, wheat berries, flax, groats, yellow lentils, red lentils, brown lentils',
				caption: 'The seed list on the back of the frame.',
			},
		],
		shown: [
			{
				src: `${IMG}/seeds-of-remembrance/fair-wall.webp`,
				alt: 'The cat piece hung low among the natural colors entries on the State Fair crop art wall, its seed card under it',
				caption: 'Among the natural colors entries at the 2025 State Fair.',
			},
			{
				src: `${IMG}/seeds-of-remembrance/seed-card-full.webp`,
				alt: 'Seed card held in a hand, titled Seeds of Remembrance with a cat and a bee, and glued samples of wild rice, black mustard, alfalfa, millet, wheat berries, flax, groats and yellow, red and brown lentils',
				caption: 'Its seed card, with a sample of all ten seeds.',
			},
		],
		description:
			'A crop art memorial to my cat, lying under an orange sun, made from ten seeds grown in Minnesota: wild rice, lentils, flax and more.',
	},
	{
		slug: 'i-like-the-one-that-says-pronto-pup',
		category: 'crop-art',
		title: 'I like the one that says “Pronto Pup”',
		year: 2025,
		materials: [
			'Cream of Wheat',
			'flax',
			'millet',
			'timothy',
			'alfalfa',
			'wild rice',
			'black poppy seeds',
			'white quinoa',
		],
		tileNote: 'Dyed or painted',
		shownAt: [{ text: 'Minnesota State Fair, 2025, dyed or painted class (amateur)' }],
		statement: [
			'This one is just for fun. In a season three episode of The Sopranos, Tony argues with Carmela about orange juice and says, “I like the one that says ‘some pulp.’” The line became a meme, because everybody has some small preference they’ll defend like a matter of honor.',
			'The Minnesota State Fair has the perfect one. The Pronto Pup, a hot dog dipped in batter and fried on a stick, was invented on the Oregon coast in the late 1930s by George and Versa Boyington, and it’s been sold at the fair since 1947. It looks a lot like a corn dog, and fairgoers will tell you at length that it isn’t one.',
			'So I brought Tony to the fair. He’s in his bathrobe holding a Pronto Pup, and the line is in his accent: “I like d’one that says Pronto Pup.” Crop art has always borrowed whatever people were looking at that year, from Lillian Colton’s Nixon to cartoon characters, and memes are the pictures everybody shares right now. Making one out of seeds turns a joke that lasts a few seconds on a phone into something glued down one seed at a time.',
		],
		image: {
			src: `${IMG}/i-like-the-one-that-says-pronto-pup/piece.webp`,
			alt: 'Seed mosaic of Tony Soprano in a bathrobe holding a Pronto Pup on a purple background, with I like d’one that says Pronto Pup lettered around him',
		},
		references: [
			{
				src: `${IMG}/i-like-the-one-that-says-pronto-pup/tony.webp`,
				alt: 'Tony Soprano in a bathrobe in his driveway, pointing at a carton of orange juice',
				caption: 'The Sopranos frame the meme comes from.',
			},
		],
		making: [
			{
				src: `${IMG}/i-like-the-one-that-says-pronto-pup/pattern.webp`,
				alt: 'Paint-by-numbers style pattern of Tony in his bathrobe in flat browns on purple',
				caption: 'My pattern: the frame flattened into a few seed colors.',
			},
			{
				src: `${IMG}/i-like-the-one-that-says-pronto-pup/sketch.webp`,
				alt: 'Pencil sketch of Tony holding a Pronto Pup on a white canvas, with the lettering drawn to his upper left',
				caption: 'October 2024: the pencil sketch on canvas.',
			},
			{
				src: `${IMG}/i-like-the-one-that-says-pronto-pup/in-progress.webp`,
				alt: 'Tony half done in black and gold seeds over a pencil sketch, the lettering started in yellow',
				caption: 'Half done over the pencil sketch.',
			},
			{
				src: `${IMG}/i-like-the-one-that-says-pronto-pup/back-seed-list-private.webp`,
				alt: 'Back of the framed board with a handwritten list of eight seeds',
				caption: 'The seed list on the back of the board.',
			},
		],
		shown: [
			{
				src: `${IMG}/i-like-the-one-that-says-pronto-pup/seed-card.webp`,
				alt: 'Seed card held in a hand, titled I like the one that says Pronto Pup, with glued samples of Cream of Wheat, flax, alfalfa, millet, black poppy seeds, white quinoa and wild rice',
				caption: 'Its seed card, with a sample of each seed.',
			},
		],
		description:
			'Tony Soprano at the Minnesota State Fair in crop art, riffing on the “some pulp” meme with a Pronto Pup.',
	},
];

export function artCategory(slug: string): ArtCategory {
	const category = ART_CATEGORIES.find((c) => c.slug === slug);
	if (!category) throw new Error(`No art category "${slug}"`);
	return category;
}

/**
 * The pieces a piece's "More" row links to: others in its category from the same year
 * first, then newer ones (nearest year first), then older ones, newest first.
 */
export function morePieces(
	piece: ArtPiece,
	count = 3,
	pieces: ArtPiece[] = ART_PIECES,
): ArtPiece[] {
	const rank = (other: ArtPiece) =>
		other.year === piece.year ? 0 : other.year > piece.year ? 1 : 2;
	return pieces
		.filter((other) => other.category === piece.category && other !== piece)
		.map((other, index) => ({ other, index }))
		.sort(
			(a, b) =>
				rank(a.other) - rank(b.other) ||
				(rank(a.other) === 1 ? a.other.year - b.other.year : b.other.year - a.other.year) ||
				a.index - b.index,
		)
		.slice(0, count)
		.map(({ other }) => other);
}

export function artPath(piece: ArtPiece): string {
	return `/art/${piece.category}/${piece.slug}/`;
}
