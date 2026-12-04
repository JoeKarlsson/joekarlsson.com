/**
 * `mapper` over every item, at most `limit` at a time, results in the items' order.
 * The build's passes over pictures were one await after another: two passes took about
 * 45 seconds of every build while one core worked.
 */
export async function mapWithConcurrency(items, limit, mapper) {
	const list = [...items];
	const results = new Array(list.length);
	let next = 0;
	const worker = async () => {
		while (next < list.length) {
			const index = next++;
			results[index] = await mapper(list[index], index);
		}
	};
	await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));
	return results;
}
