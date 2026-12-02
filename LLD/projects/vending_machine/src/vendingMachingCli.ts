import type { VendingMachine } from "./vendingMachine.js";
import * as p from "@clack/prompts";
export class VendingMachineCLI {
  constructor(private machine: VendingMachine) {}

  private showProducts(): void {
    console.log("\n----------- PRODUCTS -----------");

    this.machine
      .getInventory()
      .getProducts()
      .forEach((product) => {
        const stock =
          product.quantity > 0
            ? `${product.quantity} available`
            : "OUT OF STOCK";

        console.log(
          `${product.productCode} | ${product.name} | ₹${product.price} | ${stock}`,
        );
      });

    console.log("-------------------------------\n");
  }

  async start(): Promise<void> {
    p.intro("🥤 Interactive Vending Machine");

    while (true) {
      const action = await p.select({
        message: "Choose an action",
        options: [
          { value: "products", label: "View products" },
          { value: "buy", label: "Buy a product" },
          { value: "cancel", label: "Cancel transaction" },
          { value: "exit", label: "Exit" },
        ],
      });

      if (p.isCancel(action) || action === "exit") {
        p.outro("Thank you! Have a nice day.");
        break;
      }

      if (action === "products") {
        this.showProducts();
      }

      if (action === "buy") {
        this.showProducts();

        const code = await p.text({
          message: "Enter product code",
          placeholder: "Example: A1",
          validate(value: string | any) {
            if (!value.trim()) return "Product code is required";
          },
        });

        if (p.isCancel(code)) continue;

        this.machine.selectProduct(code.trim().toUpperCase());

        if (!this.machine.getSelectedProduct()) {
          continue;
        }

        while (this.machine.getSelectedProduct()) {
          const amount = await p.text({
            message: "Insert money in rupees, or type 0 to cancel",
            placeholder: "Example: 20",
            validate(value: string | any) {
              if (!/^\d+(\.\d{1,2})?$/.test(value)) {
                return "Enter a valid amount";
              }
            },
          });

          if (p.isCancel(amount)) {
            this.machine.cancel();
            break;
          }

          const money = Number(amount);

          if (money === 0) {
            this.machine.cancel();
            break;
          }

          this.machine.insertMoney(money);
        }
      }

      if (action === "cancel") {
        this.machine.cancel();
      }
    }
  }
}
