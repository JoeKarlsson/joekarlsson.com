import { describe, expect, it } from 'vitest';
import { phoneWithoutRepeatedTips } from '../scripts/diagrams/phone-tips.mjs';

const desktop =
	'<svg><g fill="none" data-tips="A|1&#10;B|2" data-langs="a=Korean"><rect data-minutes="aa"/><rect data-minutes="ee"/></g><g data-tips="C|3"><circle/></g></svg>';

describe('phoneWithoutRepeatedTips', () => {
	it('drops records, languages and matching minutes the desktop copy already carries', () => {
		const phone =
			'<svg><g fill="none" data-tips="A|1&#10;B|2" data-langs="a=Korean"><rect data-minutes="aa"/><rect data-minutes="ee"/></g><g data-tips="C|3"><circle/></g></svg>';
		expect(phoneWithoutRepeatedTips(desktop, phone)).toBe(
			'<svg><g fill="none" data-tips-from="wide"><rect/><rect/></g><g data-tips-from="wide"><circle/></g></svg>',
		);
	});

	it('keeps a group whose records differ from the desktop group at its position', () => {
		const phone = '<svg><g data-tips="A|1"><rect/></g></svg>';
		expect(phoneWithoutRepeatedTips(desktop, phone)).toBe(phone);
	});

	it('keeps the minutes when they differ, so the phone strip still names its own minutes', () => {
		const phone =
			'<svg><g data-tips="A|1&#10;B|2" data-langs="a=Korean"><rect data-minutes="a"/><rect data-minutes="e"/></g></svg>';
		expect(phoneWithoutRepeatedTips(desktop, phone)).toBe(
			'<svg><g data-tips-from="wide"><rect data-minutes="a"/><rect data-minutes="e"/></g></svg>',
		);
	});

	it('handles a tip group whose dots sit in nested groups, as the Bechdel chart draws them', () => {
		const wide =
			'<svg><g data-tips="A|1&#10;B|2"><g fill="pink"><circle/></g><g><circle/></g></g><g/></svg>';
		const phone =
			'<svg><g data-tips="A|1&#10;B|2"><g fill="pink"><circle/></g><g><circle/></g></g><g/></svg>';
		expect(phoneWithoutRepeatedTips(wide, phone)).toBe(
			'<svg><g data-tips-from="wide"><g fill="pink"><circle/></g><g><circle/></g></g><g/></svg>',
		);
	});
});
