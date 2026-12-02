import { Inventory } from "./src/inventory.js";
import { Product } from "./src/Product.js";
import { VendingMachine } from "./src/vendingMachine.js";
import { VendingMachineCLI } from "./src/vendingMachingCli.js";

const inventory = new Inventory([
  new Product("Coke", 40, "A1", 5),
  new Product("Chips", 20, "A2", 3),
  new Product("Chocolate", 30, "A3", 4),
]);

const machine = new VendingMachine(inventory);
const cli = new VendingMachineCLI(machine);

cli.start();
