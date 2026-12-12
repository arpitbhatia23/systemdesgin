import { AppError } from "./appError.js";
import type { Expenses } from "./expense.js";
import { Group } from "./group.js";
import { SplitStrategyFactory } from "./spitstrategy.js";
import type { splitType } from "./splitType.js";
import { User } from "./user.js";
export class Splitwise {
  private user: Map<string, User> = new Map();
  private group: Map<string, Group> = new Map();
  public addUser({ name, email }: { name: string; email: string }) {
    if (!(name.trim() && email.trim())) {
      throw new AppError("name and email is required");
    }
    email = email.trim().toLowerCase();

    const emailExist = [...this.user.values()].some(
      (user) => user.email === email,
    );

    if (emailExist) {
      throw new AppError("email is already exist");
    }
    const user = new User(name, email);
    this.user.set(user.id, user);
    console.log("user registor to application sucessfully");
    return user;
  }
  public removeUser(user: User) {
    if (!this.user.has(user.id)) {
      throw new AppError("User does not exist");
    }

    for (const group of this.group.values()) {
      if (group.hasMember(user.id)) {
        throw new AppError(`User is still a member of group ${group.name}`);
      }
    }

    this.user.delete(user.id);
    console.log("User deleted successfully");
  }
  public addGroup(name: string, description: string) {
    if (!(name.trim() && description.trim())) {
      throw new AppError("name and description is required for group");
    }

    const exitGroupName = [...this.group.values()].some(
      (group) => group.name === name.toLowerCase().trim(),
    );

    if (exitGroupName) {
      throw new AppError("group with same name  is  already exited");
    }
    const group = new Group(name.toLowerCase().trim(), description.trim());
    this.group.set(group.id, group);

    console.log("group create sucessfully");
    return group;
  }

  public removeGroup(groupId: string) {
    if (this.group.has(groupId)) {
      throw new AppError("group not exit");
    }
    this.group.delete(groupId);
    console.log("group deleted sucessfully");
  }

  public addMembersToGroup(groupId: string, usersId: string) {
    const user = this.user.get(usersId);
    const group = this.group.get(groupId);

    if (!user) {
      throw new AppError("User is not registered");
    }

    if (!group) {
      throw new AppError("Group does not exist");
    }
    group.addMenber(user);
  }
  public addExpense(
    groupId: string,
    amount: number,
    description: string,
    paidBy: string,
    splitType: splitType,
    participants: string[],
    values?: number[],
  ) {
    if (
      !(groupId && amount && description && paidBy && splitType && participants)
    ) {
      throw new AppError("groupId and expense is required");
    }
    if (!this.group.has(groupId)) {
      throw new AppError("group is not exist");
    }
    const group = this.group.get(groupId);
    if (!group) {
      throw new AppError("Group does not exist");
    }
    const strategy = SplitStrategyFactory.getStrategy(splitType);
    const splits = strategy.calculateSplit({
      amount: amount,
      participants: participants,
      values: values,
    });
    return group.addExpense(amount, description, paidBy, splitType, splits);
  }

  public showBalance(groupId: string) {
    if (!this.group.has(groupId)) {
      throw new AppError("group is not exist");
    }
    const group = this.group.get(groupId);
    if (!group) {
      throw new AppError("group is not exist");
    }
    group.balanceManger.showBalances(group.getMenbers());
  }

  public settleBalance(
    groupId: string,
    debitorId: string,
    creditorId: string,
    amount: number,
  ) {
    if (!(groupId && debitorId && creditorId && amount)) {
      throw new AppError("all filed are required");
    }
    if (!this.group.has(groupId)) {
      throw new AppError("group is not exit");
    }
    const group = this.group.get(groupId);
    if (!group) {
      throw new AppError("group is not exit");
    }
    const members = group.getMenbers();

    const isDebtorMember = members.some((user) => user.id === debitorId);

    const isCreditorMember = members.some((user) => user.id === creditorId);

    if (!isDebtorMember) {
      throw new AppError("Debtor is not a group member");
    }

    if (!isCreditorMember) {
      throw new AppError("Creditor is not a group member");
    }

    if (debitorId === creditorId) {
      throw new AppError("Debtor and creditor cannot be the same user");
    }

    group.balanceManger.settleBalance(debitorId, creditorId, amount);
  }
  public expenseHistory(groupId: string) {
    if (!this.group.has(groupId)) {
      throw new AppError("group not exist ");
    }
    const group = this.group.get(groupId);
    group?.expenseHistory();
  }

  public removeExpenseFromGroup(groupId: string, expenseId: string) {
    if (!this.group.has(groupId)) {
      throw new AppError("group not exist ");
    }
    const group = this.group.get(groupId);
    group?.removeExpense(expenseId);
  }

  public removeMemberFromGroup(groupId: string, userId: string) {
    if (!this.group.has(groupId)) {
      throw new AppError("group not exist ");
    }
    const group = this.group.get(groupId);
    group?.removeMember(userId);
  }
}
