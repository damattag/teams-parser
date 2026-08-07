export abstract class Base {
	isValid: boolean;

	constructor() {
		this.isValid = true;
	}

	protected verifyDate(date: string) {
		const dateObj = new Date(date);

		if (dateObj > new Date() || Number.isNaN(dateObj.getTime())) {
			this.isValid = false;
		}

		return dateObj;
	}
}
