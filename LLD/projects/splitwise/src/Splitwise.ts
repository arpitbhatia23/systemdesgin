import type { splitType } from "./enum.js";
import type { Expense } from "./Expense.js";
import type { Group } from "./Group.js";
import { SplitStrategyFactory } from "./Strategy.js";
import type { User } from "./user.js";

export class SplitWise {
  public addExpense(
    group: Group,
    amount: number,
    paidBy: User,
    description: string,
    participants: User[],
    splitType: splitType,
    values?: number[],
  ) {
    group.member.push(paidBy, ...participants);
    const strategy = SplitStrategyFactory.getStrategy(splitType);
    const splits = strategy.calculateSplit({
      amount,
      participants,
      values: values,
    });
    const expense: Expense = {
      id: crypto.randomUUID(),
      amount,
      description,
      paidBy,
      splitType,
      Splits: splits,
    };
    group.addExpense(expense);
    group.blanaceManger.addExpense(expense);
    group.blanaceManger.showBalances(group.member);
  }

  public settleExpense(
    group: Group,
    debtor: User,
    creditor: User,
    amount: number,
  ): void {
    group.blanaceManger.settleBalance(debtor.id, creditor.id, amount);

    console.log(
      `${debtor.name} paid ${creditor.name} ₹${(amount / 100).toFixed(2)}`,
    );

    group.blanaceManger.showBalances(group.member);
  }
}
