import type { User } from "./user.js";

export class Split {
  constructor(
    public user: User,
    public amount: number,
  ) {}
}
