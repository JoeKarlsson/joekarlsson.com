export const alt =
	'How my music setup fits together. Songs I add to my playlists in SoulSync get downloaded from Deezer first and Soulseek second, until my Deezer Premium runs out in January 2027. Artists I add go to Lidarr with the Tubifarry plugin, which downloads whole albums through Soulseek. Each tool writes to its own folder, and both folders feed one Plex music library that I play through Plexamp on my phone and Music Assistant on the speakers. They used to share one folder, which made duplicate copies ending in _2.';

export const desktop = {
	height: 500,
	draw(f) {
		f.box({
			x: 20,
			y: 16,
			w: 200,
			h: 58,
			kind: 'outline',
			label: 'Songs I add',
			sub: 'to my playlists',
			icon: 'list-music',
			size: 15,
			subSize: 13,
		});
		f.box({
			x: 420,
			y: 16,
			w: 200,
			h: 58,
			kind: 'outline',
			label: 'Artists I add',
			sub: 'whole albums',
			icon: 'user',
			size: 15,
			subSize: 13,
		});
		f.arrow([
			[120, 76],
			[120, 110],
		]);
		f.arrow([
			[520, 76],
			[520, 110],
		]);

		f.box({
			x: 20,
			y: 112,
			w: 200,
			h: 84,
			kind: 'pink',
			label: 'SoulSync',
			sub: ['Deezer first,', 'then Soulseek'],
			icon: 'refresh-cw',
			size: 15,
			subSize: 13,
		});
		f.box({
			x: 420,
			y: 112,
			w: 200,
			h: 84,
			kind: 'pink',
			label: 'Lidarr',
			sub: ['+ Tubifarry plugin'],
			logo: 'lidarr',
			size: 15,
			subSize: 13,
		});
		f.box({
			x: 250,
			y: 124,
			w: 140,
			h: 60,
			kind: 'chalk',
			label: 'Soulseek',
			sub: 'via slskd',
			logo: 'soulseek',
			size: 15,
			subSize: 13,
		});
		f.arrow(
			[
				[222, 154],
				[248, 154],
			],
			{ heads: 'both' },
		);
		f.arrow(
			[
				[392, 154],
				[418, 154],
			],
			{ heads: 'both' },
		);

		f.arrow([
			[120, 198],
			[120, 230],
		]);
		f.arrow([
			[520, 198],
			[520, 230],
		]);
		f.box({
			x: 20,
			y: 232,
			w: 200,
			h: 54,
			kind: 'outline',
			label: "SoulSync's folder",
			icon: 'folder',
			size: 13,
		});
		f.box({
			x: 420,
			y: 232,
			w: 200,
			h: 54,
			kind: 'outline',
			label: "Lidarr's folder",
			icon: 'folder',
			size: 13,
		});

		f.arrow([
			[120, 288],
			[120, 359],
			[166, 359],
		]);
		f.arrow([
			[520, 288],
			[520, 359],
			[474, 359],
		]);
		f.box({
			x: 168,
			y: 330,
			w: 304,
			h: 58,
			kind: 'chalk',
			label: 'Plex music library',
			sub: 'both folders',
			logo: 'plex',
			size: 15,
			subSize: 13,
		});

		f.arrow([
			[260, 390],
			[260, 410],
			[150, 410],
			[150, 428],
		]);
		f.arrow([
			[380, 390],
			[380, 410],
			[490, 410],
			[490, 428],
		]);
		f.box({
			x: 50,
			y: 430,
			w: 200,
			h: 58,
			kind: 'chalk',
			label: 'Plexamp',
			sub: 'my phone',
			logo: 'plexamp',
			size: 15,
			subSize: 13,
		});
		f.box({
			x: 390,
			y: 430,
			w: 200,
			h: 58,
			kind: 'chalk',
			label: 'Music Assistant',
			sub: 'speakers',
			logo: 'musicassistant',
			size: 15,
			subSize: 13,
		});

		f.handwrite(320, 240, 'kept apart:', { anchor: 'middle' });
		f.handwrite(320, 262, 'one shared folder', { anchor: 'middle' });
		f.handwrite(320, 284, 'made _2 copies', { anchor: 'middle' });
	},
};

export const phone = {
	height: 710,
	draw(f) {
		f.box({
			x: 10,
			y: 16,
			w: 165,
			h: 66,
			kind: 'outline',
			label: 'Songs',
			sub: 'I add',
			icon: 'list-music',
			size: 15,
			subSize: 14,
		});
		f.box({
			x: 185,
			y: 16,
			w: 165,
			h: 66,
			kind: 'outline',
			label: 'Artists',
			sub: 'I add',
			icon: 'user',
			size: 15,
			subSize: 14,
		});
		f.arrow([
			[92, 84],
			[92, 112],
		]);
		f.arrow([
			[267, 84],
			[267, 112],
		]);

		f.box({
			x: 10,
			y: 114,
			w: 165,
			h: 112,
			kind: 'pink',
			label: 'SoulSync',
			sub: ['Deezer first,', 'then Soulseek'],
			icon: 'refresh-cw',
			size: 15,
			subSize: 14,
			stack: true,
		});
		f.box({
			x: 185,
			y: 114,
			w: 165,
			h: 112,
			kind: 'pink',
			label: 'Lidarr',
			sub: ['+ Tubifarry,', 'via Soulseek'],
			logo: 'lidarr',
			size: 15,
			subSize: 14,
			stack: true,
		});

		f.arrow([
			[92, 228],
			[92, 256],
		]);
		f.arrow([
			[267, 228],
			[267, 256],
		]);
		f.box({
			x: 10,
			y: 258,
			w: 165,
			h: 58,
			kind: 'outline',
			label: 'Own folder',
			icon: 'folder',
			size: 14,
		});
		f.box({
			x: 185,
			y: 258,
			w: 165,
			h: 58,
			kind: 'outline',
			label: 'Own folder',
			icon: 'folder',
			size: 14,
		});

		f.arrow([
			[92, 318],
			[92, 430],
			[60, 430],
			[60, 448],
		]);
		f.arrow([
			[267, 318],
			[267, 430],
			[300, 430],
			[300, 448],
		]);
		f.box({
			x: 30,
			y: 450,
			w: 300,
			h: 58,
			kind: 'chalk',
			label: 'Plex music library',
			logo: 'plex',
			size: 15,
		});

		f.arrow([
			[92, 510],
			[92, 548],
		]);
		f.arrow([
			[267, 510],
			[267, 548],
		]);
		f.box({
			x: 10,
			y: 550,
			w: 165,
			h: 100,
			kind: 'chalk',
			label: 'Plexamp',
			sub: 'my phone',
			logo: 'plexamp',
			size: 15,
			subSize: 14,
			stack: true,
		});
		f.box({
			x: 185,
			y: 550,
			w: 165,
			h: 100,
			kind: 'chalk',
			label: 'Music Assistant',
			sub: 'speakers',
			logo: 'musicassistant',
			size: 14,
			subSize: 14,
			stack: true,
		});
		f.handwrite(180, 342, 'kept apart:', { anchor: 'middle', size: 17 });
		f.handwrite(180, 364, 'shared folder', { anchor: 'middle', size: 17 });
		f.handwrite(180, 386, 'made _2 copies', { anchor: 'middle', size: 17 });
	},
};
