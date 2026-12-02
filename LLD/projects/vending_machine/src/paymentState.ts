import { DispensingState } from "./DispensingState.js";
import type { VendingMachineState } from "./types.js";
import type { VendingMachine } from "./vendingMachine.js";

export class PaymentState implements VendingMachineState {
  constructor(private machine: VendingMachine) {}

  selectProduct(code: string): void {
    console.log("Finish or cancel your current purchase first.");
  }

  insertMoney(amount: number): void {
    if (!Number.isFinite(amount) || amount <= 0) {
      console.log("❌ Enter a valid amount.");
      return;
    }

    const product = this.machine.getSelectedProduct();

    if (!product) {
      this.machine.resetTransaction();
      return;
    }

    this.machine.addBalance(amount);

    const balance = this.machine.getBalance();

    console.log(`Received ₹${amount}`);
    console.log(`Current balance: ₹${balance}`);

    if (balance < product.price) {
      console.log(`Amount remaining: ₹${product.price - balance}`);
      return;
    }

    this.machine.setState(new DispensingState(this.machine));
    this.machine.dispense();
  }

  cancel(): void {
    const refund = this.machine.getBalance();

    console.log(`Transaction cancelled. Refund: ₹${refund}`);

    this.machine.resetTransaction();
  }
}
