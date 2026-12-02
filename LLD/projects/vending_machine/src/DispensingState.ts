import type { VendingMachineState } from "./types.js";
import type { VendingMachine } from "./vendingMachine.js";

export class DispensingState implements VendingMachineState {
  constructor(private machine: VendingMachine) {}

  selectProduct(code: string): void {
    console.log("Machine is dispensing. Please wait.");
  }

  insertMoney(amount: number): void {
    console.log("Machine is dispensing. Please wait.");
  }

  cancel(): void {
    console.log("Cannot cancel while dispensing.");
  }
}
