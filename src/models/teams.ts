import { Base } from "./base";

interface TeamProps {
  id: string;
  name: string;
  championship: string;
  foundingDate: Date;
  city: string;
  state: string;
  country: string;
  stadium: string;
  president: string;
  nickname: string | null;
  colors: string;

  isValid: boolean;
}

interface TeamInput {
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
  colors: string[];
}


export class Team extends Base implements TeamProps {
  id: string;
  name: string;
  championship: string; 
  foundingDate: Date;
  city: string;
  state: string;
  country: string;
  stadium: string;
  president: string;
  nickname: string | null;
  colors: string;

  constructor(input: TeamInput) {
    super();

    this.id = input.id;
    this.name = input.name;
    this.championship = input.championship;
    this.foundingDate = this.verifyDate(input.foundingDate);
    this.city = input.city;
    this.state = input.state;
    this.country = input.country;
    this.stadium = input.stadium;
    this.president = input.president;
    this.nickname = input.nickname;
    this.colors = this.parseColors(input.colors);
  }

  private parseColors(colors: string[]) {
    return colors.map((color) => color.trim()).join("|");
  }
}