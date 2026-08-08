import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import { finished } from 'node:stream/promises';
import { stringify } from 'csv-stringify';
import { type PLAYERS_FILE, TEAMS_FILE } from './main.ts';

const TEAMS_COLUMNS = [
	'Id do Clube',
	'Nome',
	'Campeonato',
	'Data de Fundação',
	'Cidade',
	'Estado',
	'País',
	'Estádio',
	'Presidente',
	'Apelido',
	'Cores',
];

const PLAYERS_COLUMNS = [
	'Id do Clube',
	'Id do Jogador',
	'Nome',
	'Idade',
	'Gols',
	'Data de Estreia',
	'Posição',
	'Número da Camisa',
];

export async function writeCsvInBatches(
	records: Iterable<Record<string, unknown>>,
	outputPath: typeof TEAMS_FILE | typeof PLAYERS_FILE,
): Promise<void> {
	const fileStream = createWriteStream(outputPath, { encoding: 'utf8' });

	const csvStream = stringify({
		header: true,
		record_delimiter: '\r\n',
		quoted: false,
		quoted_match: /[",\r\n]/,
		bom: true,
		columns: outputPath === TEAMS_FILE ? TEAMS_COLUMNS : PLAYERS_COLUMNS,
	});

	csvStream.pipe(fileStream);

	try {
		for (const row of records) {
			if (!csvStream.write(row)) {
				await once(csvStream, 'drain');
			}
		}

		csvStream.end();
		await finished(fileStream);
	} catch (error) {
		console.error('Error writing CSV file:', error);
	}
}
