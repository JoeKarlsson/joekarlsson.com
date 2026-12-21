/// <reference types="astro/client" />

interface Window {
	plausible?: (event: string, options?: { props?: Record<string, string> }) => void;
}

// Speculation Rules prerendering (Chromium); not in TypeScript's DOM types yet
interface Document {
	readonly prerendering?: boolean;
}
