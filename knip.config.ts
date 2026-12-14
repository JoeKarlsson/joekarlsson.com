import type { KnipConfig } from 'knip';

const config: KnipConfig = {
	// Scripts run by hand or from package.json; listing them lets knip check their imports
	entry: ['scripts/**/*.mjs'],
	project: ['src/**/*.{ts,js,astro,mjs}', 'scripts/**/*.mjs'],
	ignoreBinaries: [
		// lychee is installed via GitHub Action, not npm
		'lychee',
		// vale is installed from its GitHub release in CI, not npm
		'vale',
		// pandoc is a Homebrew tool, used only by scripts/sync-paper.mjs on a local machine
		'pandoc',
		// exiftool is a Homebrew tool, used only by scripts/mark-art-no-ai-training.mjs in the pre-commit hook
		'exiftool',
		// media tests and scripts shell out to the system ffmpeg, which CI installs with apt
		'ffmpeg',
		'ffprobe',
		// boiling-thumbnail and generate-work-thumbnails, run by hand, shell out to img2webp from libwebp (brew install webp)
		'img2webp',
		// Mac-only scripts run by hand (youtube-thumbnail, collage/cutout, media/find-text-images) compile Vision helpers with swiftc
		'swiftc',
	],
	// Imported only from CSS (src/styles/global.css: @import 'tailwindcss'), which knip doesn't read
	ignoreDependencies: ['tailwindcss'],
	ignoreExportsUsedInFile: true,
};

export default config;
