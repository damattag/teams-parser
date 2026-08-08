class Mutex {
	private current: Promise<void> = Promise.resolve();

	async runExclusive<T>(fn: () => Promise<T>): Promise<T> {
		let resolveMutex: () => void;
		const next = new Promise<void>((resolve) => {
			resolveMutex = resolve;
		});

		const previous = this.current;
		this.current = previous.then(() => next);

		await previous;
		try {
			return await fn();
		} finally {
			resolveMutex!();
		}
	}
}

export const writeLock = new Mutex();
