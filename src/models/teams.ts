import type { InputTeam } from '../interfaces/input.ts';
import { Base } from './base.ts';

interface TeamProps {
	id: string;
	name: string;
	championship: string;
	foundingDate: string;
	city: string;
	state: string;
	country: string;
	stadium: string;
	president: string;
	nickname: string | null;
	colors: string;

	isValid: boolean;
}

export class Team extends Base implements TeamProps {
	id: string;
	name: string;
	championship: string;
	foundingDate: string;
	city: string;
	state: string;
	country: string;
	stadium: string;
	president: string;
	nickname: string | null;
	colors: string;

	private validChampionships = ['SERIE A', 'SERIE B'];

	constructor(input: Omit<InputTeam, 'players'>) {
		super();

		this.id = this.verifyString(input.club_id);
		this.name = this.verifyString(input.name);
		this.championship = this.verifyString(input.championship);
		this.foundingDate = this.verifyDate(input.founding_date);
		this.city = this.verifyString(input.city);
		this.state = this.verifyString(input.state);
		this.country = this.verifyString(input.country);
		this.stadium = this.verifyString(input.stadium);
		this.president = this.verifyString(input.president);
		this.nickname = this.verifyString(input.nickname);
		this.colors = this.parseColors(input.colors);
		this.verifyChampionship(input.championship);
	}

	private parseColors(colors: string[] | null) {
		if (!colors) {
			return '';
		}

		return colors.map((color) => color.trim()).join('|');
	}

	private verifyChampionship(championship: string) {
		const normalizedChampionship = championship
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.trim()
			.toUpperCase();

		if (!this.validChampionships.includes(normalizedChampionship)) {
			this.isValid = false;
		}
	}
}
