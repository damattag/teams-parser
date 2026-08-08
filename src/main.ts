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

	const teams = new Set<Team>();
	const players = new Set<Player>();
	for await (const line of lines) {
		if (!line.trim()) continue;

		const data = JSON.parse(line) as InputTeam;
		const team = new Team(data);

		if (!team.isValid) {
			continue;
		}

		for (const player of data.players) {
			const playerObj = new Player({ club_id: data.club_id, ...player });

			if (playerObj.isValid) {
				players.add(playerObj);
			}
		}

		teams.add(team);

		if (teams.size >= BATCH_SIZE) {
			await writeCsvInBatches(teams, TEAMS_FILE);
			teams.clear();
		}

		if (players.size >= BATCH_SIZE) {
			await writeCsvInBatches(players, PLAYERS_FILE);
			players.clear();
		}
	}

	if (teams.size > 0) {
		await writeCsvInBatches(teams, TEAMS_FILE);
	}

	if (players.size > 0) {
		await writeCsvInBatches(players, PLAYERS_FILE);
	}
}

main();
