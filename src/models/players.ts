import { Base } from "./base";

interface PlayerProps {
  teamId: string;
  id: string;
  name: string;
  age: number;
  goals: number;
  debutDate: Date;
  position: string;
  number: number;

}

interface PlayerInput {
  teamId: string;
  id: string;
  name: string;
  age: number;
  goals: number;
  debutDate: string;
  position: string;
  number: number;
}

export class Player extends Base implements PlayerProps {
  teamId: string;
  id: string;
  name: string;
  age: number;
  goals: number;
  debutDate: Date;
  position: string;
  number: number;

  constructor(input: PlayerInput) {
    super();

    this.id = input.id;
    this.name = input.name;
    this.position = input.position;
    this.number = input.number;
    this.teamId = input.teamId;
    this.age = input.age;
    this.goals = input.goals;
    this.debutDate = this.verifyDate(input.debutDate);
  }
}