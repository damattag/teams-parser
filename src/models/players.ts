import type { InputPlayer } from '../interfaces/input.ts';
import { Base } from './base.ts';

interface PlayerProps {
	teamId: string;
	id: string;
	name: string;
	age: number | '';
	goals: number | '';
	debutDate: string;
	position: string;
	number: number | '';
}

export class Player extends Base implements PlayerProps {
	teamId: string;
	id: string;
	name: string;
	age: number | '';
	goals: number | '';
	debutDate: string;
	position: string;
	number: number | '';

	constructor(input: InputPlayer & { club_id: string }) {
		super();

		this.id = this.verifyString(input.player_id);
		this.name = this.verifyString(input.name);
		this.position = this.verifyString(input.position);
		this.number = this.verifyNumber(input.shirt_number);
		this.teamId = this.verifyString(input.club_id);
		this.age = this.verifyNumber(input.age);
		this.goals = this.verifyNumber(input.goals);
		this.debutDate = this.verifyDate(input.debut_date);
	}
}
