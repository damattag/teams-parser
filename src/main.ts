import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import type { InputTeam } from './interfaces/input.ts';
import { Player } from './models/players.ts';
import { Team } from './models/teams.ts';

const BATCH_SIZE = 100;

async function main() {
	const file = createReadStream('./sample_clubes (1).jsonl', {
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
	}

	console.log(teams.size);
	console.log(players.size);
}

main();
