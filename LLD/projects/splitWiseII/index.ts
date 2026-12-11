import { Splitwise } from "./src/splitwise.js";
import { splitType } from "./src/splitType.js";
import { ErrorHandler } from "./src/errorHandler.js";

function main() {
  const splitwise = new Splitwise();

  // ================= USER REGISTRATION =================

  const user1 = splitwise.addUser({
    name: "Aurpit",
    email: "aurpitaurpit@gmail.com",
  });

  const user2 = splitwise.addUser({
    name: "Rahul",
    email: "rahul@example.com",
  });

  const user3 = splitwise.addUser({
    name: "Rohit",
    email: "rohit@example.com",
  });

  const user4 = splitwise.addUser({
    name: "Aman",
    email: "aman@example.com",
  });

  const user5 = splitwise.addUser({
    name: "Karan",
    email: "karan@example.com",
  });

  const user6 = splitwise.addUser({
    name: "Vikram",
    email: "vikram@example.com",
  });

  // ================= GROUP CREATION =================

  const group = splitwise.addGroup(
    "Goa Trip",
    "Shared expenses for hotels, food and transport.",
  );

  // ================= GROUP MEMBERS =================

  const users = [user1, user2, user3, user4, user5];

  [...users, user6].forEach((user) => {
    splitwise.addMembersToGroup(group.id, user.id);
  });

  const participants = users.map((user) => user.id);

  // ================= EQUAL SPLIT =================

  const hotelExpense = splitwise.addExpense(
    group.id,
    15000,
    "Hotel booking",
    user1.id,
    splitType.Equal,
    participants,
  );

  // ================= EXACT SPLIT =================

  const dinnerExpense = splitwise.addExpense(
    group.id,
    5000,
    "Dinner at beach restaurant",
    user2.id,
    splitType.Exact,
    participants,
    [1200, 800, 1000, 1500, 500],
  );

  // ================= PERCENTAGE SPLIT =================

  const cabExpense = splitwise.addExpense(
    group.id,
    4000,
    "Cab booking for sightseeing",
    user3.id,
    splitType.Percentage,
    participants,
    [20, 25, 15, 30, 10],
  );

  // ================= EXPENSE HISTORY =================

  splitwise.expenseHistory(group.id);

  // ================= INITIAL BALANCES =================

  console.log("\n========== BEFORE SETTLEMENT ==========");

  splitwise.showBalance(group.id);

  // ================= PARTIAL SETTLEMENT =================

  splitwise.settleBalance(group.id, user4.id, user1.id, 1000);

  // ================= FULL SETTLEMENT =================

  splitwise.settleBalance(group.id, user5.id, user1.id, 3000);

  console.log("\n========== AFTER SETTLEMENT ==========");

  splitwise.showBalance(group.id);

  // ================= REMOVE MEMBER: INVALID =================

  console.log("\n========== REMOVE MEMBER WITH DEBT ==========");

  ErrorHandler.execute(() => {
    splitwise.removeMemberFromGroup(group.id, user4.id);
  });

  // Expected: Error because Aman has outstanding debts.

  // ================= REMOVE MEMBER: VALID =================

  console.log("\n========== REMOVE MEMBER WITHOUT DEBT ==========");

  splitwise.removeMemberFromGroup(group.id, user6.id);

  // Expected: Vikram removed successfully.

  // ================= REMOVE EXPENSE =================

  console.log("\n========== REMOVE HOTEL EXPENSE ==========");

  splitwise.removeExpenseFromGroup(group.id, hotelExpense.id);

  // ================= UPDATED EXPENSE HISTORY =================

  splitwise.expenseHistory(group.id);

  // ================= FINAL BALANCES =================

  console.log("\n========== AFTER EXPENSE REMOVAL ==========");

  splitwise.showBalance(group.id);

  console.log("\nApplication executed successfully.");
}

// ================= GLOBAL ERROR HANDLER =================

ErrorHandler.execute(main);
