import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { writeCsvInBatches } from './create-file.ts';
import type { InputTeam } from './interfaces/input.ts';
import { Player } from './models/players.ts';
import { Team } from './models/teams.ts';

const BATCH_SIZE = 100;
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

	const teams: Team[] = [];
	const players: Player[] = [];
	for await (const line of lines) {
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
				players.push(playerObj);
			}
		}

		teams.push(team);

		if (teams.length >= BATCH_SIZE) {
			await writeCsvInBatches(teams, TEAMS_FILE);
			teams.length = 0;
		}

		if (players.length >= BATCH_SIZE) {
			await writeCsvInBatches(players, PLAYERS_FILE);
			players.length = 0;
		}
	}

	if (teams.length > 0) {
		await writeCsvInBatches(teams, TEAMS_FILE);
	}

	if (players.length > 0) {
		await writeCsvInBatches(players, PLAYERS_FILE);
	}
}

main();
