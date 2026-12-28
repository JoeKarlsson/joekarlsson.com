import { stripVTControlCharacters } from 'node:util';
import { describe, expect, it } from 'vitest';
import { terminalCard, terminalRuns, wrapWords } from '../src/utils/terminal-card';

describe('wrapWords', () => {
	it('breaks at spaces and keeps every line within the width', () => {
		const lines = wrapWords(
			'Are English sentences getting shorter? About 40% of the drop is punctuation',
			20,
		);
		expect(lines.join(' ')).toBe(
			'Are English sentences getting shorter? About 40% of the drop is punctuation',
		);
		for (const line of lines) expect(line.length).toBeLessThanOrEqual(20);
	});
});

describe('terminalCard', () => {
	it('shows the live numbers and the newest post, and no line runs past 80 columns', () => {
		const card = terminalCard({
			runningContainers: 72,
			proxmoxNodes: 2,
			cpuThreads: 160,
			latestTitle: 'Are English sentences getting shorter? About 40% of the drop is punctuation',
			latestUrl: 'https://joekarlsson.com/blog/are-english-sentences-getting-shorter/',
		});
		const plain = stripVTControlCharacters(card);
		expect(plain).toContain('run 72 containers');
		expect(plain).toContain('72 containers, 2 Proxmox nodes, 160 threads');
		expect(plain.replace(/\s+/g, ' ')).toContain(
			'getting shorter? About 40% of the drop is punctuation',
		);
		for (const line of plain.split('\n')) expect(line.length).toBeLessThanOrEqual(80);
	});

	it('wraps every text line to a narrower card, so a 360px phone never breaks one again', () => {
		const card = terminalCard(
			{
				runningContainers: 75,
				proxmoxNodes: 2,
				cpuThreads: 160,
				latestTitle: 'Lidarr and its alternatives: self-hosted music downloaders in 2027',
				latestUrl: 'https://joekarlsson.com/blog/lidarr/',
			},
			30,
		);
		const wrapped = stripVTControlCharacters(card)
			.split('\n')
			.filter((line) => !line.includes('https://') && !line.includes('get along'));
		// Two spaces, the 10-character label column, then the text
		for (const line of wrapped) expect(line.length).toBeLessThanOrEqual(2 + 10 + 30);
	});
});

describe('terminalRuns', () => {
	it('turns the escape codes into styled runs and drops them from the text', () => {
		const [line] = terminalRuns(
			'  \x1b[90mlatest    \x1b[0mHello \x1b[38;2;255;79;216m\x1b[1mJOE\x1b[0m',
		);
		expect(line).toEqual([
			{ text: '  ', pink: false, muted: false, bold: false },
			{ text: 'latest    ', pink: false, muted: true, bold: false },
			{ text: 'Hello ', pink: false, muted: false, bold: false },
			{ text: 'JOE', pink: true, muted: false, bold: true },
		]);
	});
});
