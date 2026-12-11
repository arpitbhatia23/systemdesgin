import type { Split } from "./split.js";
import type { splitType } from "./splitType.js";

export class Expenses {
  public id: string = crypto.randomUUID();
  public createdAt: Date = new Date();
  constructor(
    public amount: number,
    public description: string,
    public paidBy: string,
    public splitType: splitType,
    public splits: Split[],
  ) {}
}
