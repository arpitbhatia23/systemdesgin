**_Class diagram of Splitwise (current implementation)_**

```mermaid
classDiagram
    direction TB

    class User {
        +string id
        +string name
        +string email
    }

    class SplitType {
        <<enumeration>>
        Equal = "equal"
        Exact = "exact"
        Percentage = "percentage"
    }



    class Expense {
        +string id
        +number amount
        +string description
        +User paidBy
        +splitType splitType
        +Split[] splits
    }

    class Split {
        +User user
        +number amount
    }

    class Group {
        +string name
        +User[] member
        +Expense[] expense
        +addMember(user) void
        +removeMember(userId) void
        +addExpense(expense) void
        +removeExpense(expense) void
    }

    class Balance {
        +User from
        +User to
        +number amount
    }

    class BlanceManger {
        +Map~string, Expense~ expense
        -Map~string, Balance~ balance
        +addExpense(expense) void
    }

    class SplitWise {
        +addExpense(group, amount, paidBy, description, participants, splitType) void
        +settleExpense( group: Group,debtor: User,creditor: User,amount: number,)
    }

    Expense --> User : paidBy
    Expense --> SplitType : splitType
    Expense *-- "0..*" Split : splits
    Split --> User : user
    Group *-- "0..*" User : member
    Group o-- "0..*" Expense : expense
    SplitWise --> Group : adds expense
    SplitWise --> User : payer and participants
    BlanceManger o-- "0..*" Balance : balance
    BlanceManger --> Expense : processes
    Balance --> User : from
    Balance --> User : to
```

> **Current limitations:** `Equal`, `Exact`, and `Percentage` are represented as an enum, but split calculation strategies and balance calculations are not implemented yet. `Expense` automatically generates its own `id`; `ExpenseProps` currently documents an `id`, while `Group.addExpense()` accepts `ExpenseProps`. `BlanceManger` is misspelled in the code and its `addExpense()` method is a placeholder.

**_Flow diagram of the current SplitWise implementation_**

```mermaid
flowchart TD
    A([Start]) --> B[Receive group and expense details]
    B --> C[Add paidBy and participants to group.member]
    C --> D[Create expense data]
    D --> E[Call group.addExpense]
    E --> F{ExpenseProps accepted?}
    F -- No: structure mismatch --> G[Fix Expense and ExpenseProps design]
    F -- Yes --> H[Push expense data into group.expense]
    H --> I([Expense stored in group])

    J([Planned: balance update]) -.-> K[Calculate splits]
    K -.-> L[Calculate payer and participant balances]
    L -.-> M[Update BalanceManager]

    I -. future flow .-> J
```

**_Sequence diagram of the current SplitWise implementation_**

```mermaid
sequenceDiagram
    actor Caller
    participant SW as SplitWise
    participant G as Group
    participant EP as ExpenseProps

    Caller->>SW: addExpense(group, amount, paidBy, description, participants, splitType)

    SW->>G: push paidBy and participants into member
    G-->>SW: Members updated

    SW->>EP: Create expense input object
    EP-->>SW: amount, paidBy, description, splitType

    SW->>G: addExpense(expenseObject)
    G->>G: expense.push(expenseObject)
    G-->>SW: Expense added

    SW-->>Caller: Expense operation completed

    Note over SW,G: No split calculation is performed.
    Note over G: Expense is stored as ExpenseProps, but Group.expense is typed as Expense[].

    rect rgb(11, 10, 10)
        participant BM as BlanceManger
        participant E as Expense
        participant B as Balance

        Note over BM,B: Planned behavior is not implemented
        Caller--xBM: BalanceManager is not called
        BM--xE: addExpense(expense) does not update balances
        BM--xB: No balance entries are created or changed
    end
```
