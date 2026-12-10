# **Splitwise – Low-Level Design Requirements**

Build a simplified version of **Splitwise** as an LLD case study.

Since you want to practice LLD without login, we'll focus on the core expense-sharing logic, users, groups, balances, and settlements.

## **1. Functional requirements**

### **User management**

- Create a user with `id`, `name`, and `email`.
- No authentication or login required.
- Users can be selected directly when creating expenses.

### **Group management**

- Create a group with a name.
- Add or remove members from a group.
- A group contains multiple users.
- Track expenses belonging to a group.

### **Expense management**

A user can create an expense with:

- Amount
- Description
- Paid by one user
- Participants who share the expense
- Split type

Support three split types:

**1. Equal split**

₹900 shared by 3 people

Each person owes ₹300.

**2. Exact amount split**

₹900 shared as ₹500, ₹250, ₹150

Each participant owes their specified amount.

**3. Percentage split**

₹900 shared as 50%, 30%, 20%

Each participant owes their percentage of the total.

### **Balance management**

- Track how much each user owes another user.
- Show total amount a user owes.
- Show total amount a user is owed.
- Show the net balance of each user.
- Update balances when an expense is added or deleted.

### **Settlement**

- A user can settle a debt with another user.
- Record the settlement amount.
- Update balances after settlement.
- Prevent settlement amounts greater than the outstanding debt.

### **Expense history**

- View all expenses in a group.
- View expenses paid by a specific user.
- View expenses involving a specific user.
- Delete an expense and reverse its balance impact.

## **2. Non-functional requirements**

- Use in-memory data structures; no database required initially.
- Use OOP and SOLID principles.
- Keep expense splitting logic independent of the expense manager.
- Use floating-point-safe money calculations, preferably integer paise.
- Validate all expense amounts and split values.
- Handle rounding differences correctly.
- Prevent invalid operations, such as adding an expense with no participants.

## **3. Out of scope**

Do not implement these in the first version:

- Login or authentication
- Payment gateway integration
- Notifications
- Currency conversion
- Recurring expenses
- Receipt scanning
- Real-time synchronization
- Database persistence

## **4. Core entities**

| Entity           | Responsibility                      |
| ---------------- | ----------------------------------- |
| `User`           | Stores user details                 |
| `Group`          | Maintains group members             |
| `Expense`        | Stores expense information          |
| `Split`          | Represents each participant's share |
| `Balance`        | Tracks debt between two users       |
| `Settlement`     | Records repayment                   |
| `ExpenseManager` | Coordinates expense operations      |

## **5. Suggested design patterns**

| Pattern               | Where to use                              |
| --------------------- | ----------------------------------------- |
| Strategy              | Equal, exact, and percentage split        |
| Factory               | Create split strategy based on split type |
| Observer (optional)   | Notify balance updates                    |
| Repository (optional) | Abstract in-memory storage                |

**Strategy Pattern is the most important pattern for this case study.** Each split type has different calculation logic, but the expense manager should not need to know those details.

## **6. Example scenario**

Three users:

- A – Alice
- B – Bob
- C – Charlie

Alice pays ₹900 for dinner, split equally between all three.

| User    | Paid | Share | Net   |
| ------- | ---- | ----- | ----- |
| Alice   | ₹900 | ₹300  | +₹600 |
| Bob     | ₹0   | ₹300  | -₹300 |
| Charlie | ₹0   | ₹300  | -₹300 |

The resulting balances are:

- Bob owes Alice ₹300.
- Charlie owes Alice ₹300.

If Bob settles ₹300 with Alice, Bob's outstanding balance becomes zero.

## **7. LLD challenge – Start here**

Implement the following classes first:

```
class User {}

class Group {}

class Expense {}

class Split {}

interface SplitStrategy {
  calculateSplits(
    amount: number,
    participants: User[]
  ): Split[];
}
```

Your first task is to implement **EqualSplitStrategy**.

Requirements:

1. Accept a total amount and participants.
2. Divide the amount equally.
3. Handle rounding correctly.
4. Return a `Split[]`.
5. Do not modify the original participant array.

Do not implement the entire Splitwise system at once. Start with the split strategy, then build expense creation and balance calculation around it.
