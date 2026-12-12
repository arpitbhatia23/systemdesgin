import { AppError } from "./appError.js";
import { BalanceManger } from "./balancemanger.js";
import { Expenses } from "./expense.js";
import type { Split } from "./split.js";
import type { splitType } from "./splitType.js";
import { User } from "./user.js";

export class Group {
  public id: string = crypto.randomUUID();
  private member: Map<string, User> = new Map();
  private expense: Map<string, Expenses> = new Map();
  public balanceManger = new BalanceManger();
  constructor(
    public name: String,
    public description: string,
  ) {}
  public addMenber(user: User) {
    if (!user) {
      throw new AppError("user is required");
    }
    if (this.member.has(user.id)) {
      throw new AppError("User ID already exists in group");
    }

    // Check duplicate email
    const emailExists = [...this.member.values()].some(
      (member) =>
        member.email.trim().toLowerCase() === user.email.trim().toLowerCase(),
    );

    if (emailExists) {
      throw new AppError("User email already exists in group");
    }
    this.member.set(user.id, user);
    console.log("user add in group");
  }
  public addExpense(
    amount: number,
    description: string,
    paidBy: string,
    splitType: splitType,
    Splits: Split[],
  ) {
    if (!this.member.has(paidBy)) {
      throw new AppError("paidby user id is not exit in group");
    }
    const expense = new Expenses(
      amount,
      description,
      paidBy,
      splitType,
      Splits,
    );

    this.expense.set(expense.id, expense);
    this.balanceManger.addExpense(expense);
    return expense;
  }
  public getMenbers() {
    return [...this.member.values()];
  }
  public expenseHistory(): void {
    const expenses = [...this.expense.values()];

    if (expenses.length === 0) {
      console.log("No expenses found in this group.");
      return;
    }

    console.log(`\n========== EXPENSE HISTORY ==========\n`);

    console.table(
      expenses.map((expense, index) => ({
        "S.No": index + 1,
        Description: expense.description,
        "Paid By": this.member.get(expense.paidBy)?.name ?? expense.paidBy,
        Amount: `₹${(expense.amount / 100).toFixed(2)}`,
        "Split Type": expense.splitType,
        Date: new Date(expense.createdAt).toLocaleDateString("en-IN"),
      })),
    );

    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    console.log(`Total Expenses: ${expenses.length}`);
    console.log(`Total Amount: ₹${(total / 100).toFixed(2)}`);
    console.log("=====================================\n");
  }
  public removeMember(userId: string) {
    if (!this.member.has(userId)) {
      throw new AppError("user not exit in group");
    }
    if (this.balanceManger.hasOutstandingBalance(userId)) {
      throw new AppError(
        "Cannot remove member. Settle outstanding balances first",
      );
    }
    this.member.delete(userId);
    console.log("user remove sucessfully");
  }
  public hasMember(userId: string): boolean {
    return this.member.has(userId);
  }
  public removeExpense(expenseId: string) {
    if (!this.expense.has(expenseId)) {
      throw new AppError("expense not found");
    }
    const expense = this.expense.get(expenseId);
    if (!expense) {
      throw new AppError("expense not found");
    }
    this.balanceManger.reverseExpense(expense);
    this.expense.delete(expenseId);
    console.log("expense remove");
  }
}
