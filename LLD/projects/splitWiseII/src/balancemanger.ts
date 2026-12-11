import { AppError } from "./appError.js";
import { Balance } from "./balance.js";
import type { Expenses } from "./expense.js";
import { Settlement } from "./settelment.js";
import type { User } from "./user.js";

export class BalanceManger {
  private balance: Map<string, Balance> = new Map();
  private settelments: Map<string, Settlement> = new Map();
  private generateKey(debtorId: string, creditorId: string) {
    return JSON.stringify([debtorId, creditorId]);
  }
  public addExpense(expense: Expenses): void {
    const payerId = expense.paidBy;

    for (const split of expense.splits) {
      // Skip payer's own share
      if (split.UserId === payerId) continue;

      this.updateBalance(split.UserId, payerId, split.amount);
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

    const formatMoney = (amount: number) => `₹${(amount / 100).toFixed(2)}`;

    const balances = [...this.balance.values()].filter(
      (balance) => balance.amount > 0,
    );

    console.log("\n========== GROUP BALANCE SHEET ==========\n");

    if (balances.length === 0) {
      console.log("All expenses are settled!");
      return;
    }

    console.log("OUTSTANDING DEBTS\n");

    console.table(
      balances.map((balance, index) => ({
        "S.No": index + 1,
        "Paid By": users.get(balance.CerditorId)?.name ?? balance.CerditorId,
        "Owed By": users.get(balance.debitorId)?.name ?? balance.debitorId,
        "Amount Due": formatMoney(balance.amount),
        Status: "Pending",
      })),
    );

    // Calculate individual net balances
    const summary = new Map<string, number>(
      members.map((user) => [user.id, 0]),
    );

    for (const balance of balances) {
      summary.set(
        balance.debitorId,
        (summary.get(balance.debitorId) ?? 0) - balance.amount,
      );

      summary.set(
        balance.CerditorId,
        (summary.get(balance.CerditorId) ?? 0) + balance.amount,
      );
    }

    console.log("\n========== MEMBER SUMMARY ==========\n");

    console.table(
      [...summary.entries()].map(([userId, amount]) => ({
        Member: users.get(userId)?.name ?? userId,
        "To Pay": formatMoney(Math.max(0, -amount)),
        "To Receive": formatMoney(Math.max(0, amount)),
        Status: amount > 0 ? "Receivable" : amount < 0 ? "Payable" : "Settled",
      })),
    );

    const total = balances.reduce((sum, balance) => sum + balance.amount, 0);

    console.log(`\nTotal Outstanding : ${formatMoney(total)}`);
    console.log(`Pending Debts     : ${balances.length}`);
    console.log(`Total Members     : ${members.length}`);
    console.log("========================================\n");
  }

  public settleBalance(
    debtorId: string,
    creditorId: string,
    amount: number,
  ): Settlement {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new AppError("Invalid settlement amount");
    }

    if (debtorId === creditorId) {
      throw new AppError("Cannot settle with yourself");
    }

    const key = this.generateKey(debtorId, creditorId);

    const balance = this.balance.get(key);

    if (!balance) {
      throw new AppError("No outstanding debt found");
    }

    if (amount > balance.amount) {
      throw new AppError("Settlement exceeds outstanding debt");
    }

    const settlement = new Settlement(debtorId, creditorId, amount);

    // Reduce outstanding balance
    balance.amount -= amount;

    // Remove fully settled debt
    if (balance.amount === 0) {
      this.balance.delete(key);
    }

    // Record settlement history
    this.settelments.set(settlement.id, settlement);

    return settlement;
  }

  public getSettlements(): Settlement[] {
    return [...this.settelments.values()];
  }
  public hasOutstandingBalance(userId: string) {
    for (const balance of this.balance.values()) {
      if (
        (balance.debitorId === userId || balance.CerditorId === userId) &&
        balance.amount > 0
      ) {
        return true;
      }
    }

    return false;
  }
  public reverseExpense(expense: Expenses) {
    for (const split of expense.splits) {
      if (split.UserId === expense.paidBy) {
        continue;
      }

      this.updateBalance(expense.paidBy, split.UserId, split.amount);
    }
  }
}
