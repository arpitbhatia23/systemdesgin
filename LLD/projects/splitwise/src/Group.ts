import { BlanceManger } from "./BalanceManger.js";
import type { Expense } from "./Expense.js";
import type { User } from "./user.js";

export class Group {
  public blanaceManger = new BlanceManger();
  public member: User[] = [];
  public expense: Expense[] = [];
  constructor(public name: string) {}
  public addMember(user: User) {
    this.member.push(user);
  }

  public removeMember(userId: string) {
    this.member = this.member.filter((user) => user.id !== userId);
  }
  public addExpense(expense: Expense) {
    this.expense.push(expense);
  }
  public removeExpense(expense: Expense) {
    this.expense = this.expense.filter((Expense) => Expense.id !== expense.id);
  }
  public showExpense() {
    console.dir(this.expense[0]?.Splits);
  }
}
