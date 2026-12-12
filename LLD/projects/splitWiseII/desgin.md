```mermaid
---
config:
  theme: dark
  themeVariables:
    primaryColor: "#000408"
    primaryTextColor: "#fafafa"
    primaryBorderColor: "#000000"
    lineColor: "#ff0447"
    fontFamily: "jetBrains Mono"
    fontSize: "14px"
---
classDiagram
direction LR
class AppError{
   +message
   +code
}
class ErrorHandler{
   +exicution()
}
class Error{}
class SplitWise {
  -Map users
  -Map groups
  +addUser()
  +removeUser()
  +addGroup()
  +addMembersToGroup()
  +removeGroup()
  +addExpense()
  +settleBalance()
  +showBalance()
  +expenseHistory()
  +removeExpesneFromGroup()
  +removeMemberfromGroup()
}

class User {
  +string id
  +string name
  +string email
}

class Group {
  -string id
  -string name
  -Map members
  -Map expenses
  + description
  -BalanceManager balanceManager
  +addMember()
  +removeMember()
  +addExpense()
  +removeExpense()
  +updateExpense()
  +getMembers()
  +expenseHistory()
  + hasMember()
}

class Expense {
  +string id
  +number amount
  +string description
  +string paidBy
  +Date createdAt
  +SplitType splitType
  +Split[] splits
}

class Split {
  +string userId
  +number amount
}

class SplitType {
  <<enumeration>>
  EQUAL
  EXACT
  PERCENTAGE
}

class BalanceManager {
  -Map balances
  -Map settlements
  -generateKey()
  +addExpense()
  +reverseExpense()
  +updateExpense()
  +showBalance()
  +settleBalance()
  + hasOutstandingBalance()
  +reverseExpense()
}

class Balance {
  +string creditorId
  +string debtorId
  +number amount
}

class Settlement {
  +string id
  +string debtorId
  +string creditorId
  +number amount
  +Date createdAt
}

class SplitFactory {
  +getStrategy()$
}

class SplitStrategy {
  <<interface>>
  +calculateSplit()
}

class EqualSplit
class ExactSplit
class PercentageSplit

SplitWise o-- User
SplitWise *-- Group
Group o-- User
Group *-- Expense
Group *-- BalanceManager
SplitWise ..> SplitFactory
Expense *-- Split
Expense --> SplitType
Expense --> User : paidBy
Split --> User
BalanceManager *-- Balance
BalanceManager *-- Settlement
SplitFactory ..> SplitStrategy
SplitStrategy <|.. EqualSplit
SplitStrategy <|.. ExactSplit
SplitStrategy <|.. PercentageSplit
Error <|-- AppError
SplitWise ..> AppError : throws
ErrorHandler ..> AppError : handles

style AppError fill:#FFE4E6,stroke:#E11D48,color:#881337
style ErrorHandler fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A
style Splitwise fill:#DCFCE7,stroke:#16A34A,color:#14532D

%% Facade
style SplitWise fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A,stroke-width:3px

%% Domain Entities
style Group fill:#DCFCE7,stroke:#16A34A,color:#14532D
style User fill:#DCFCE7,stroke:#16A34A,color:#14532D
style Expense fill:#DCFCE7,stroke:#16A34A,color:#14532D
style Split fill:#DCFCE7,stroke:#16A34A,color:#14532D

%% Balance Management
style BalanceManager fill:#FFE4E6,stroke:#E11D48,color:#881337,stroke-width:2px
style Balance fill:#FFE4E6,stroke:#E11D48,color:#881337
style Settlement fill:#FFE4E6,stroke:#E11D48,color:#881337

%% Factory
style SplitFactory fill:#FEF3C7,stroke:#D97706,color:#78350F,stroke-width:2px

%% Strategy Pattern
style SplitStrategy fill:#F3E8FF,stroke:#9333EA,color:#581C87,stroke-width:2px
style EqualSplit fill:#F3E8FF,stroke:#9333EA,color:#581C87
style ExactSplit fill:#F3E8FF,stroke:#9333EA,color:#581C87
style PercentageSplit fill:#F3E8FF,stroke:#9333EA,color:#581C87

%% Enumeration
style SplitType fill:#F1F5F9,stroke:#64748B,color:#334155
```
