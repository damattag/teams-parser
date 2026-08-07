import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import type { Team } from './models/teams';

const BATCH_SIZE = 100;

async function main() {
	const file = createReadStream('./sample_clubes (1).jsonl', {
		encoding: 'utf-8',
	});

	const line = createInterface({
		input: file,
		crlfDelay: Infinity,
	});

	const _teams: Team[] = [];
	for await (const data of line) {
		console.log(data);
	}
}

main();
