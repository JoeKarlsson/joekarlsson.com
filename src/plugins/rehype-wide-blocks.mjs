/**
 * Put each code block and table that sits straight in an article into a plain box
 * (.wide-block, article.css), which reaches across the empty margin on wide screens.
 *
 * The block inside narrows to the text column by itself wherever a margin note, a margin
 * picture or "On this page" sits beside it: a block with its own formatting context never
 * overlaps a float, but the browser only measures that against its parent's box, so the
 * reach has to be on a parent. Code with [!margin] comments has its own box already
 * (.code-noted, rehype-margin-notes.mjs) and keeps to the text, clear of its notes.
 */
const isWide = (node) =>
	node.type === 'element' &&
	(node.tagName === 'pre' || node.properties?.className?.includes?.('table-scroll'));

export default function rehypeWideBlocks() {
	return (tree) => {
		tree.children = tree.children.map((node) =>
			isWide(node)
				? {
						type: 'element',
						tagName: 'div',
						properties: { className: ['wide-block'] },
						children: [node],
					}
				: node,
		);
	};
}
