import { Balance } from "./Balance.js";
import type { Expense } from "./Expense.js";
import { Settlement } from "./Setlement.js";
import type { User } from "./user.js";

export class BlanceManger {
  private balance: Map<string, Balance> = new Map();
  private setlement: Map<string, Settlement> = new Map();
  private generateKey(debtorId: string, creditorId: string) {
    return JSON.stringify([debtorId, creditorId]);
  }

  public addExpense(expense: Expense): void {
    const payerId = expense.paidBy.id;

    for (const split of expense.Splits) {
      // Skip payer's own share
      if (split.user.id === payerId) continue;

      this.updateBalance(split.user.id, payerId, split.amount);
    }
  }

  private updateBalance(
    debtorId: string,
    creditorId: string,
    amount: number,
  ): void {
    if (amount === 0) return;

    const key = this.generateKey(debtorId, creditorId);
    const reverseKey = this.generateKey(creditorId, debtorId);

    const reverseBalance = this.balance.get(reverseKey);

    // Cancel opposite debts first
    if (reverseBalance) {
      const deduction = Math.min(reverseBalance.amount, amount);

      reverseBalance.amount -= deduction;
      amount -= deduction;

      if (reverseBalance.amount === 0) {
        this.balance.delete(reverseKey);
      }
    }

    if (amount === 0) return;

    const balance = this.balance.get(key);

    if (balance) {
      balance.amount += amount;
    } else {
      this.balance.set(key, new Balance(debtorId, creditorId, amount));
    }
  }

  public showBalances(members: User[]): void {
    const users = new Map(members.map((user) => [user.id, user]));

    const balances = [...this.balance.values()].map((balance) => ({
      debtor: users.get(balance.debtorId)?.name ?? balance.debtorId,
      creditor: users.get(balance.creditorId)?.name ?? balance.creditorId,
      amount: `₹${(balance.amount / 100).toFixed(2)}`,
    }));

    console.table(balances);

    console.log("\nOutstanding Debts:");

    for (const balance of balances) {
      console.log(
        `${balance.debtor} owes ${balance.creditor} ${balance.amount}`,
      );
    }
  }

  public settleBalance(
    debtorId: string,
    creditorId: string,
    amount: number,
  ): Settlement {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new Error("Invalid settlement amount");
    }

    if (debtorId === creditorId) {
      throw new Error("Cannot settle with yourself");
    }

    const key = this.generateKey(debtorId, creditorId);

    const balance = this.balance.get(key);

    if (!balance) {
      throw new Error("No outstanding debt found");
    }

    if (amount > balance.amount) {
      throw new Error("Settlement exceeds outstanding debt");
    }

    const settlement = new Settlement(
      crypto.randomUUID(),
      debtorId,
      creditorId,
      amount,
    );

    // Reduce outstanding balance
    balance.amount -= amount;

    // Remove fully settled debt
    if (balance.amount === 0) {
      this.balance.delete(key);
    }

    // Record settlement history
    this.setlement.set(settlement.id, settlement);

    return settlement;
  }

  public getSettlements(): Settlement[] {
    return [...this.setlement.values()];
  }
}
