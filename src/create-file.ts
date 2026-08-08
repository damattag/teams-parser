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

const writtenFiles = new Set<string>();

export async function writeCsvInBatches(
	records: Iterable<Record<string, unknown>>,
	outputPath: typeof TEAMS_FILE | typeof PLAYERS_FILE,
): Promise<void> {
	const isFirstWrite = !writtenFiles.has(outputPath);
	console.log(isFirstWrite);
	writtenFiles.add(outputPath);

	const fileStream = createWriteStream(outputPath, {
		encoding: 'utf8',
		flags: isFirstWrite ? 'w' : 'a',
	});

	const csvStream = stringify({
		header: isFirstWrite,
		record_delimiter: '\r\n',
		quoted: false,
		quoted_match: /[",\r\n]/,
		bom: isFirstWrite,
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
