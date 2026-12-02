import { PaymentState } from "./paymentState.js";
import type { VendingMachineState } from "./types.js";
import type { VendingMachine } from "./vendingMachine.js";

export class IdleState implements VendingMachineState {
  constructor(private machine: VendingMachine) {}

  selectProduct(code: string): void {
    const inventory = this.machine.getInventory();
    const product = inventory.getProduct(code);

    if (!product) {
      console.log("❌ Invalid product code");
      return;
    }

    if (!inventory.isAvailable(code)) {
      console.log("❌ Product is out of stock");
      return;
    }

    this.machine.setSelectedProduct(product);
    this.machine.setState(new PaymentState(this.machine));

    console.log(`\nSelected: ${product.name}`);
    console.log(`Price: ₹${product.price}`);
    console.log("Please insert money.");
  }

  insertMoney(amount: number): void {
    console.log("Please select a product first.");
  }

  cancel(): void {
    console.log("No active transaction.");
  }
}
