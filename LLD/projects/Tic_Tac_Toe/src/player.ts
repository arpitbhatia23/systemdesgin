import type { Mark } from "./type.js";

export class Player {
  constructor(
    public readonly name: string,
    public readonly mark: Mark,
  ) {}
}
