import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { writeCsvInBatches } from './create-file.ts';
import type { InputTeam } from './interfaces/input.ts';
import { Player } from './models/players.ts';
import { Team } from './models/teams.ts';
import { writeLock } from './write-lock.ts';

const BATCH_SIZE = 100;
const MAX_CONCURRENCY = 10;

export const TEAMS_FILE = 'outputs/clubs.csv' as const;
export const PLAYERS_FILE = 'outputs/players.csv' as const;

async function main() {
	process.on('uncaughtException', (error) => {
		console.error('Uncaught Exception:', error);
	});

	process.on('unhandledRejection', (reason, _promise) => {
		console.error('Unhandled Rejection:', reason);
	});

	const filePath = process.argv[2];

	if (!filePath) {
		console.error('Please provide a file path');
		process.exit(1);
	}

	const file = createReadStream(filePath, {
		encoding: 'utf-8',
	});

	const lines = createInterface({
		input: file,
		crlfDelay: Infinity,
	});

	console.time('Total time');

	const rawLinesBatch: string[] = [];
	const activePromises: Set<Promise<void>> = new Set();

	const processBatchAndWrite = async (linesToProcess: string[]) => {
		const teamsBatch: Team[] = [];
		const playersBatch: Player[] = [];

		for (const line of linesToProcess) {
			if (!line.trim()) continue;

			let data: InputTeam;
			try {
				data = JSON.parse(line) as InputTeam;
			} catch (error) {
				console.error('Error parsing line:', line);
				continue;
			}

			const team = new Team(data);

			if (!team.isValid) {
				continue;
			}

			for (const player of data.players) {
				const playerObj = new Player({ club_id: data.club_id, ...player });

				if (playerObj.isValid) {
					playersBatch.push(playerObj);
				}
			}

			teamsBatch.push(team);
		}

		await writeLock.runExclusive(async () => {
			if (teamsBatch.length > 0) {
				await writeCsvInBatches(teamsBatch, TEAMS_FILE);
			}
			if (playersBatch.length > 0) {
				await writeCsvInBatches(playersBatch, PLAYERS_FILE);
			}
		});
	};

	for await (const line of lines) {
		rawLinesBatch.push(line);

		if (rawLinesBatch.length >= BATCH_SIZE) {
			const batchToProcess = [...rawLinesBatch];
			rawLinesBatch.length = 0;

			const promise = processBatchAndWrite(batchToProcess);
			activePromises.add(promise);

			promise.finally(() => {
				activePromises.delete(promise);
			});

			if (activePromises.size >= MAX_CONCURRENCY) {
				await Promise.race(activePromises);
			}
		}
	}

	if (rawLinesBatch.length > 0) {
		const promise = processBatchAndWrite(rawLinesBatch);
		activePromises.add(promise);
	}

	await Promise.all(activePromises);

	console.timeEnd('Total time');
}

main();
