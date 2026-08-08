import type { InputPlayer } from '../interfaces/input.ts';
import { Base } from './base.ts';

interface PlayerProps {
	'Id do Clube': string;
	'Id do Jogador': string;
	Nome: string;
	Idade: number | '';
	Gols: number | '';
	'Data de Estreia': string;
	Posição: string;
	'Número da Camisa': number | '';
}

export class Player extends Base implements PlayerProps {
	'Id do Clube': string;
	'Id do Jogador': string;
	Nome: string;
	Idade: number | '';
	Gols: number | '';
	'Data de Estreia': string;
	Posição: string;
	'Número da Camisa': number | '';

	constructor(input: InputPlayer & { club_id: string }) {
		super();

		this['Id do Jogador'] = this.verifyString(input.player_id);
		this.Nome = this.verifyString(input.name);
		this.Posição = this.verifyString(input.position);
		this['Número da Camisa'] = this.verifyNumber(input.shirt_number);
		this['Id do Clube'] = this.verifyString(input.club_id);
		this.Idade = this.verifyNumber(input.age);
		this.Gols = this.verifyNumber(input.goals);
		this['Data de Estreia'] = this.verifyDate(input.debut_date);
	}
}
