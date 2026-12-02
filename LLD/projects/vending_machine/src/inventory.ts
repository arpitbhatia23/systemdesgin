import type { Inventory as InventoryType, Product } from "./types.js";

export class Inventory implements InventoryType {
  private products: Map<string, Product> = new Map();
  constructor(product: Product[]) {
    product.forEach((product) =>
      this.products.set(product.productCode, product),
    );
  }
  public getProduct(productCode: string): Product | undefined {
    return this.products.get(productCode);
  }
  public getProducts(): Product[] | [] {
    return [...this.products.values()];
  }
  public isAvailable(productCode: string): boolean {
    const product = this.getProduct(productCode);

    return product !== undefined && product.quantity > 0;
  }
  public despense(productCode: string): Product {
    const product = this.getProduct(productCode);
    if (!product || product.quantity <= 0) {
      throw new Error("Product is unavailable");
    }
    product.quantity--;
    return product;
  }
}
