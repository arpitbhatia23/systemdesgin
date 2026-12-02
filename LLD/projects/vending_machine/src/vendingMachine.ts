import { IdleState } from "./idleState.js";
import type {
  Inventory,
  Product,
  VendingMachineState as IVendingMachineState,
} from "./types.js";

export class VendingMachine {
  private state: IVendingMachineState;
  private selectedProduct: Product | null = null;
  private balance = 0;
  constructor(private inventory: Inventory) {
    this.state = new IdleState(this);
  }
  public setState(state: IVendingMachineState): void {
    this.state = state;
  }
  public getInventory() {
    return this.inventory;
  }

  public getSelectedProduct(): Product | null {
    return this.selectedProduct;
  }

  public getBalance(): number {
    return this.balance;
  }

  public setSelectedProduct(product: Product | null): void {
    this.selectedProduct = product;
  }

  public addBalance(amount: number): void {
    this.balance += amount;
  }

  public resetTransaction(): void {
    this.balance = 0;
    this.selectedProduct = null;
    this.setState(new IdleState(this));
  }

  public selectProduct(code: string): void {
    this.state.selectProduct(code);
  }

  public insertMoney(amount: number): void {
    this.state.insertMoney(amount);
  }

  public cancel(): void {
    this.state.cancel();
  }

  public dispense(): void {
    const product = this.selectedProduct;

    if (!product) {
      throw new Error("No product selected");
    }
    if (this.balance < product.price) {
      throw new Error("Insufficient payment");
    }
    this.inventory.despense(product.productCode);

    const change = this.balance - product.price;

    console.log(`\n🥤 Dispensing ${product.name}...`);

    if (change > 0) {
      console.log(`💰 Returning change: ₹${change}`);
    }

    console.log("✅ Purchase successful!");

    this.resetTransaction();
  }
}
