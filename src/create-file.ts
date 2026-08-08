import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import { finished } from 'node:stream/promises';
import { stringify } from 'csv-stringify';

export async function writeCsvInBatches(
	records: Iterable<Record<string, unknown>>,
	outputPath: string,
): Promise<void> {
	const fileStream = createWriteStream(outputPath, { encoding: 'utf8' });

	const csvStream = stringify({
		header: true,
		record_delimiter: '\r\n',
		quoted: true,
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
