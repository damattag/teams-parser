export abstract class Base {
	[key: string]: unknown;
	isValid: boolean;

	constructor() {
		this.isValid = true;
	}

	protected verifyDate(date?: string | null) {
		if (!date) {
			return '';
		}

		const dateObj = new Date(date);

		if (dateObj > new Date() || Number.isNaN(dateObj.getTime())) {
			this.isValid = false;

			return '';
		}

		const day = dateObj.getUTCDate().toString().padStart(2, '0');
		const month = (dateObj.getUTCMonth() + 1).toString().padStart(2, '0');
		const year = dateObj.getUTCFullYear();

		return `${year}-${month}-${day}`;
	}

	protected verifyNumber(value?: number | null) {
		if (value === null || value === undefined || value < 0) {
			return '';
		}

		return value;
	}

	protected verifyString(value?: string | null) {
		if (!value) {
			return '';
		}

		const normalizedValue = value
			.replace(/\r\n/g, '\n')
			.replace(/\r/g, '\n')
			.replace(/\n/g, '\r\n');

		const mustQuote = /[",\r\n]/.test(normalizedValue);

		if (!mustQuote) {
			return normalizedValue;
		}

		return `"${normalizedValue.replace(/"/g, '""')}"`;
	}
}
