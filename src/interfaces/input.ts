export interface InputTeam {
	club_id: string;
	name: string;
	championship: string;
	founding_date: string;
	city: string;
	state: string;
	country: string;
	stadium: string;
	president: string;
	nickname: string | null;
	colors: string[] | null;
	titles: number;
	players: InputPlayer[];
}

export interface InputPlayer {
	player_id: string;
	name: string;
	age: number;
	goals: number;
	debut_date: string;
	position: string;
	shirt_number: number;
	nationality: string;
	market_value: number;
}
