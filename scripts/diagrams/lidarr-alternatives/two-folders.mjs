export const alt =
	'How my music setup fits together. Songs I add to Deezer playlists go to SoulSync, which syncs the playlists daily and downloads each track from Deezer first and Soulseek second. Artists I follow go to Lidarr with the Tubifarry plugin, which downloads whole albums through Soulseek. Each tool writes to its own folder, and both folders feed one Plex music library that I play through Plexamp on my phone and Music Assistant on the speakers.';

export const desktop = {
	height: 500,
	draw(f) {
		f.box({
			x: 20,
			y: 16,
			w: 200,
			h: 58,
			kind: 'chalk',
			label: 'Deezer playlists',
			sub: 'where I add songs',
			logo: 'deezer',
			size: 15,
			subSize: 13,
		});
		f.box({
			x: 420,
			y: 16,
			w: 200,
			h: 58,
			kind: 'outline',
			label: 'Artists I follow',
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
			sub: ['syncs daily,', 'Deezer first'],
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

		f.handwrite(320, 246, 'a shared folder', { anchor: 'middle' });
		f.handwrite(320, 270, 'made _2 copies', {
			anchor: 'middle',
			arrow: [[382, 266], [414, 258], 0.2],
		});
	},
};

export const phone = {
	height: 640,
	draw(f) {
		f.box({
			x: 10,
			y: 16,
			w: 165,
			h: 66,
			kind: 'chalk',
			label: 'Deezer',
			sub: 'playlists',
			logo: 'deezer',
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
			sub: 'I follow',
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
			[92, 360],
			[60, 360],
			[60, 378],
		]);
		f.arrow([
			[267, 318],
			[267, 360],
			[300, 360],
			[300, 378],
		]);
		f.box({
			x: 30,
			y: 380,
			w: 300,
			h: 58,
			kind: 'chalk',
			label: 'Plex music library',
			logo: 'plex',
			size: 15,
		});

		f.arrow([
			[92, 440],
			[92, 478],
		]);
		f.arrow([
			[267, 440],
			[267, 478],
		]);
		f.box({
			x: 10,
			y: 480,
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
			y: 480,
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
	},
};
