import type { splitType } from "./enum.js";
import type { Split } from "./Splits.js";
import type { User } from "./user.js";

export class Expense {
  constructor(
    public id: string,
    public amount: number,
    public description: string,
    public paidBy: User,
    public splitType: splitType,
    public Splits: Split[],
  ) {}
}
