import type { InputTeam } from '../interfaces/input.ts';
import { Base } from './base.ts';

interface TeamProps {
	'Id do Clube': string;
	Nome: string;
	Campeonato: string;
	'Data de Fundação': string;
	Cidade: string;
	Estado: string;
	País: string;
	Estádio: string;
	Presidente: string;
	Apelido: string | null;
	Cores: string;

	isValid: boolean;
}

export class Team extends Base implements TeamProps {
	'Id do Clube': string;
	Nome: string;
	Campeonato: string;
	'Data de Fundação': string;
	Cidade: string;
	Estado: string;
	País: string;
	Estádio: string;
	Presidente: string;
	Apelido: string | null;
	Cores: string;

	private validChampionships = ['SERIE A', 'SERIE B'];

	constructor(input: Omit<InputTeam, 'players'>) {
		super();

		this['Id do Clube'] = this.verifyString(input.club_id);
		this.Nome = this.verifyString(input.name);
		this.Campeonato = this.verifyString(input.championship);
		this['Data de Fundação'] = this.verifyDate(input.founding_date);
		this.Cidade = this.verifyString(input.city);
		this.Estado = this.verifyString(input.state);
		this.País = this.verifyString(input.country);
		this.Estádio = this.verifyString(input.stadium);
		this.Presidente = this.verifyString(input.president);
		this.Apelido = this.verifyString(input.nickname, true);
		this.Cores = this.parseColors(input.colors);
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
