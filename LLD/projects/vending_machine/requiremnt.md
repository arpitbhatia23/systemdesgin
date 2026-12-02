LLD Machine-Coding Project 2: Vending Machine
Project Goal
Design and implement a vending machine that sells products such as
snacks and drinks. The machine should manage inventory, accept payments,
dispense products, return change, and handle invalid or unavailable
selections.

1. Functional Requirements
   Product and Inventory

- Add products to the machine with a product code, name, price, and
  quantity.
- Display the products currently available for purchase.
- Track the quantity of each product.
- Prevent a product with zero quantity from being purchased.
- Update inventory after a successful purchase.
  Product Selection
- Allow a customer to select a product using its product code.
- Validate that the selected product code exists.
- Validate that the selected product is in stock.
- Keep track of the currently selected product.
  Payment
- Accept money from the customer.
- Track the total amount inserted for the current purchase.
- Check whether the inserted amount is enough to pay for the selected
  product.
- Reject or handle insufficient payment without dispensing the
  product.
- Return inserted money if the selection is invalid or the product is
  unavailable.
  Dispensing and Change
- Dispense the selected product only after successful payment.
- Return change when the customer inserts more than the product price.
- Clear the current selection and payment amount after the transaction
  finishes.
- Ensure a product is dispensed only once per successful transaction.
  Machine State
- Track the machine's current state.
- Prevent actions that are invalid for the current state.
- Support a clear transaction flow, such as:
  - Idle
  - Product selected
  - Awaiting payment
  - Dispensing
  - Returning change / completing transaction

2. Suggested Classes
   These are suggestions, not mandatory class names. Choose a design that
   keeps responsibilities clear.

- VendingMachine --- coordinates the customer transaction.
- Product --- represents a product and its details.
- Inventory --- stores products and manages stock quantities.
- Payment --- handles money inserted and payment validation.
- Money or Coin --- represents accepted payment denominations, if
  needed.
- VendingMachineState --- represents or implements the machine's
  states.
- ChangeCalculator --- calculates the change to return, if needed.

3. Design Concepts to Practice
   Concept Possible application
   State Pattern Idle, product selected, awaiting
   payment, dispensing

Strategy Pattern Payment handling or change
calculation

Encapsulation Keep inventory, payment, and
machine state controlled

Single Responsibility Principle Separate inventory, payment, and
dispensing responsibilities
Composition Build the machine using inventory,
payment, and state objects
Do not force a design pattern where a simple class or method is
sufficient. Explain why each pattern is useful in your design. 4. Suggested Transaction Flow

1. Customer views available products.
2. Customer selects a product code.
3. Machine validates the code and stock.
4. Machine accepts payment.
5. Machine checks whether enough money has been inserted.
6. If payment is insufficient, the customer can insert more money or
   cancel.
7. If payment is sufficient, the machine dispenses the product.
8. Machine returns any change.
9. Machine reduces the product quantity and resets the transaction.
10. Edge Cases to Handle

- Unknown product code.
- Product out of stock.
- Insufficient payment.
- Excess payment and change calculation.
- Customer cancels before dispensing.
- Invalid action for the current machine state.
- Empty inventory.
- A repeated dispense or completion request.
- Payment or dispensing failure.

6. First Coding Task: type.ts
   Start by defining the core TypeScript types only. Do not implement the
   full vending machine yet.

Define types for:

- Product
- Product code
- Machine state
- Payment amount
- Purchase result
  Challenge: Represent machine states explicitly using a TypeScript
  enum or union type. Make the types expressive enough to prevent
  unclear or invalid transaction states.

7. Implementation Rules

- Use TypeScript and organize the project into multiple files.
- Keep each class responsible for one main concern.
- Prefer dependency injection for components that may vary, such as
  payment or change calculation.
- Do not expose internal inventory structures directly.
- Add tests for successful purchases and failure cases.
- Build incrementally: types first, then product/inventory, then state
  and payment, and finally the machine coordinator.
  Completion Criteria
  The project is complete when a customer can select an available product,
  pay for it, receive the product and any change, and the machine
  correctly handles invalid selections, insufficient payment, stock
  issues, cancellation, and invalid state transitions.
