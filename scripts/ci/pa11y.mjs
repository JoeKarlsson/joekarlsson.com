// Checks every page in .pa11yci.json for accessibility problems, four at a time. Each page gets its
// own browser: sharing one failed half the pages with "Target.closeTarget" errors.
// Calls pa11y directly: the pa11y-ci wrapper brought in cheerio, and with it parse5 and domutils
// versions that have open advisories and no fix cheerio accepts, for a sitemap option this site
// never used.
// Exits 1 on any issue, on a page that can't be checked, or on an empty page list.
// Usage: node scripts/ci/pa11y.mjs [config.json]
import { readFileSync } from 'node:fs';
import pa11y from 'pa11y';

const PARALLEL_PAGES = 4;
const { defaults, urls } = JSON.parse(readFileSync(process.argv[2] ?? '.pa11yci.json', 'utf8'));
if (!urls?.length) throw new Error('No pages to check: the config has no urls');

const queue = [...urls];
let passed = 0;

async function checkPagesUntilQueueIsEmpty() {
	for (let url = queue.shift(); url; url = queue.shift()) {
		try {
			const { issues } = await pa11y(url, defaults);
			if (issues.length === 0) passed += 1;
			console.log(`${issues.length === 0 ? 'ok  ' : 'FAIL'} ${url}: ${issues.length} issues`);
			for (const { message, selector, context } of issues) {
				console.log(`  - ${message}\n    ${selector}\n    ${context?.replace(/\s+/g, ' ')}`);
			}
		} catch (error) {
			console.log(`FAIL ${url}: could not be checked: ${error.message}`);
		}
	}
}

await Promise.all(Array.from({ length: PARALLEL_PAGES }, checkPagesUntilQueueIsEmpty));
console.log(`${passed}/${urls.length} pages passed`);
if (passed < urls.length) process.exitCode = 1;
