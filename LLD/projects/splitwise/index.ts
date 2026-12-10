import {
  intro,
  outro,
  select,
  multiselect,
  text,
  isCancel,
  cancel,
  log,
} from "@clack/prompts";

import process from "node:process";
import { randomUUID } from "node:crypto";

import { splitType } from "./src/enum.js";
import { Group } from "./src/Group.js";
import { SplitWise } from "./src/Splitwise.js";
import { User } from "./src/user.js";
import type { Settlement } from "./src/Setlement.js";

// ==========================================
// INITIALIZATION
// ==========================================

const aurpit = new User("1", "Aurpit", "aurpitaurpit@gmail.com");
const rahul = new User("2", "Rahul", "rahul@example.com");
const amit = new User("3", "Amit", "amit@example.com");

const users: User[] = [aurpit, rahul, amit];

const splitwise = new SplitWise();
const group = new Group("Goa Trip");

group.member.push(...users);

// =========================================
// UTILITY FUNCTIONS
// ==========================================

// Convert rupees to integer paise.
// Example: "250.50" => 25050

function toPaise(value: string): number {
  const input = value.trim();

  if (!/^\d+(\.\d{1,2})?$/.test(input)) {
    throw new Error("Invalid amount");
  }

  const [rupees = "0", decimal = ""] = input.split(".");

  const paise = BigInt(rupees) * 100n + BigInt(decimal.padEnd(2, "0"));

  if (paise > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("Amount is too large");
  }

  return Number(paise);
}

// Convert paise to formatted rupees.

function toRupees(amount: number): string {
  const paise = BigInt(amount);
  const rupees = paise / 100n;
  const decimal = (paise % 100n).toString().padStart(2, "0");

  return `₹${rupees.toLocaleString("en-IN")}.${decimal}`;
}

// Handle cancellation and remove symbol from return type.

function handleCancel<T>(value: T): Exclude<T, symbol> {
  if (isCancel(value)) {
    cancel("Operation cancelled.");
    process.exit(0);
  }

  return value as Exclude<T, symbol>;
}

// Validate positive monetary amounts.

function validateAmount(value: string | undefined): string | undefined {
  if (!value?.trim()) {
    return "Amount is required";
  }

  try {
    if (toPaise(value) <= 0) {
      return "Amount must be greater than zero";
    }
  } catch {
    return "Enter a valid amount with up to 2 decimal places";
  }

  return undefined;
}

// Find user by ID.

function getUser(id: string): User {
  const user = users.find((user) => user.id === id);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
}

// Generate Clack selection options.

function userOptions() {
  return users.map((user) => ({
    value: user.id,
    label: user.name,
    hint: user.email,
  }));
}

// ==========================================
// ADD USER
// ==========================================

async function addUser(): Promise<void> {
  const name = handleCancel(
    await text({
      message: "Enter user name",
      placeholder: "John",
      validate: (value) => {
        if (!value?.trim()) {
          return "Name is required";
        }
      },
    }),
  );

  const email = handleCancel(
    await text({
      message: "Enter email address",
      placeholder: "john@example.com",
      validate: (value) => {
        if (!value?.trim()) {
          return "Email is required";
        }

        const email = value.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return "Invalid email address";
        }

        if (users.some((user) => user.email.toLowerCase() === email)) {
          return "Email already exists";
        }
      },
    }),
  );

  const user = new User(randomUUID(), name.trim(), email.trim().toLowerCase());

  users.push(user);
  group.member.push(user);

  log.success(`${user.name} added successfully`);
}

// ==========================================
// ADD EXPENSE
// ==========================================

async function addExpense(): Promise<void> {
  const description = handleCancel(
    await text({
      message: "Enter expense description",
      placeholder: "Hotel booking",
      validate: (value) => {
        if (!value?.trim()) {
          return "Description is required";
        }
      },
    }),
  );

  const amountInput = handleCancel(
    await text({
      message: "Enter expense amount (₹)",
      placeholder: "25000.50",
      validate: validateAmount,
    }),
  );

  const amount = toPaise(amountInput);

  // Select payer.

  const payerId = handleCancel(
    await select({
      message: "Who paid the expense?",
      options: userOptions(),
    }),
  );

  const paidBy = getUser(payerId);

  // Select participants.

  const participantIds = handleCancel(
    await multiselect({
      message: "Select expense participants",
      options: userOptions(),
      required: true,
    }),
  );

  const participants = participantIds.map(getUser);

  // Select split strategy.

  const type = handleCancel(
    await select({
      message: "Select split type",
      options: [
        {
          value: splitType.Equal,
          label: "Equal Split",
          hint: "Divide equally",
        },
        {
          value: splitType.Exact,
          label: "Exact Split",
          hint: "Enter individual amounts",
        },
        {
          value: splitType.Percentage,
          label: "Percentage Split",
          hint: "Divide by percentage",
        },
      ],
    }),
  );

  let values: number[] | undefined;

  // ==========================================
  // EXACT SPLIT
  // ==========================================

  if (type === splitType.Exact) {
    values = [];

    let remaining = amount;

    for (const user of participants) {
      const input = handleCancel(
        await text({
          message: `Enter ${user.name}'s share (₹)`,
          placeholder: "5000",
          validate: (value) => {
            if (!value?.trim()) {
              return "Amount is required";
            }

            try {
              const share = toPaise(value);

              if (share > remaining) {
                return `Maximum available: ${toRupees(remaining)}`;
              }
            } catch {
              return "Enter a valid amount";
            }
          },
        }),
      );

      const share = toPaise(input);

      values.push(share);
      remaining -= share;

      log.info(`Remaining amount: ${toRupees(remaining)}`);
    }

    if (remaining !== 0) {
      throw new Error(`Unallocated amount: ${toRupees(remaining)}`);
    }
  }

  // ==========================================
  // PERCENTAGE SPLIT
  // ==========================================

  if (type === splitType.Percentage) {
    values = [];

    let remaining = 100;

    for (const user of participants) {
      const input = handleCancel(
        await text({
          message: `Enter ${user.name}'s percentage (%)`,
          placeholder: "50",
          validate: (value) => {
            if (!value?.trim()) {
              return "Percentage is required";
            }

            if (!/^\d+$/.test(value.trim())) {
              return "Enter a whole-number percentage";
            }

            const percentage = Number(value);

            if (
              !Number.isInteger(percentage) ||
              percentage < 0 ||
              percentage > remaining
            ) {
              return `Enter a percentage between 0 and ${remaining}`;
            }
          },
        }),
      );

      const percentage = Number(input);

      values.push(percentage);
      remaining -= percentage;

      log.info(`Remaining percentage: ${remaining}%`);
    }

    if (remaining !== 0) {
      throw new Error("Total percentage must equal 100%");
    }
  }

  // ==========================================
  // CREATE EXPENSE
  // ==========================================

  splitwise.addExpense(
    group,
    amount,
    paidBy,
    description.trim(),
    participants,
    type,
    values,
  );

  log.success(`Expense of ${toRupees(amount)} added successfully`);
}

// ==========================================
// SETTLE EXPENSE
// ==========================================

async function settleExpense(): Promise<void> {
  const debtorId = handleCancel(
    await select({
      message: "Who is paying the debt?",
      options: userOptions(),
    }),
  );

  const creditorId = handleCancel(
    await select({
      message: "Who is receiving the payment?",
      options: userOptions().filter((user) => user.value !== debtorId),
    }),
  );

  const amountInput = handleCancel(
    await text({
      message: "Enter settlement amount (₹)",
      placeholder: "5000",
      validate: validateAmount,
    }),
  );

  const amount = toPaise(amountInput);

  const debtor = getUser(debtorId);
  const creditor = getUser(creditorId);

  splitwise.settleExpense(group, debtor, creditor, amount);

  log.success(`${debtor.name} paid ${creditor.name} ${toRupees(amount)}`);
}

// ==========================================
// SHOW BALANCES
// ==========================================

function showBalances(): void {
  log.info("Outstanding balances");

  group.blanaceManger.showBalances(group.member);
}

// ==========================================
// SHOW EXPENSE HISTORY
// ==========================================

function showExpenses(): void {
  log.info("Expense history");

  group.showExpense();
}

// ==========================================
// SHOW SETTLEMENT HISTORY
// ==========================================

function showSettlements(): void {
  const settlements = group.blanaceManger.getSettlements();

  if (settlements.length === 0) {
    log.info("No settlements recorded yet");
    return;
  }

  console.table(
    settlements.map((settlement: Settlement) => ({
      ID: settlement.id,
      "Paid By": getUser(settlement.debtorId).name,
      "Received By": getUser(settlement.creditorId).name,
      Amount: toRupees(settlement.amount),
      Date: settlement.createdAt.toLocaleString(),
    })),
  );
}

// ==========================================
// SHOW USERS
// ==========================================

function showUsers(): void {
  console.table(
    users.map((user) => ({
      ID: user.id,
      Name: user.name,
      Email: user.email,
    })),
  );
}

// ==========================================
// MAIN MENU
// ==========================================

async function main(): Promise<void> {
  intro("💸 Splitwise CLI — Goa Trip");

  while (true) {
    const action = handleCancel(
      await select({
        message: "What would you like to do?",
        options: [
          {
            value: "add-user",
            label: "👤 Add User",
          },
          {
            value: "add-expense",
            label: "💰 Add Expense",
          },
          {
            value: "balances",
            label: "📊 Show Balances",
          },
          {
            value: "settle",
            label: "🤝 Settle Debt",
          },
          {
            value: "expenses",
            label: "🧾 Expense History",
          },
          {
            value: "settlements",
            label: "📜 Settlement History",
          },
          {
            value: "users",
            label: "👥 Show Users",
          },
          {
            value: "exit",
            label: "🚪 Exit",
          },
        ],
      }),
    );

    try {
      switch (action) {
        case "add-user":
          await addUser();
          break;

        case "add-expense":
          await addExpense();
          break;

        case "balances":
          showBalances();
          break;

        case "settle":
          await settleExpense();
          break;

        case "expenses":
          showExpenses();
          break;

        case "settlements":
          showSettlements();
          break;

        case "users":
          showUsers();
          break;

        case "exit":
          outro("Thanks for using Splitwise!");
          return;
      }
    } catch (error) {
      log.error(error instanceof Error ? error.message : String(error));
    }
  }
}

// ==========================================
// START APPLICATION
// ==========================================

main().catch((error: unknown) => {
  log.error(error instanceof Error ? error.message : String(error));

  process.exitCode = 1;
});
