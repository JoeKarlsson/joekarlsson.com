import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** Every .html file under dir, at any depth. */
export function htmlFiles(dir) {
	return readdirSync(dir, { withFileTypes: true, recursive: true })
		.filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
		.map((entry) => join(entry.parentPath, entry.name));
}
