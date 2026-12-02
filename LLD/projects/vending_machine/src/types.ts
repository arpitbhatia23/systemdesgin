interface Product {
  name: string;
  price: number;
  productCode: string;
  quantity: number;
}
interface Inventory {
  getProducts: () => Product[] | [];
  getProduct: (productCode: string) => Product | undefined;
  isAvailable: (productCode: string) => boolean;
  despense: (productCode: string) => Product;
}
interface VendingMachineState {
  selectProduct(code: string): void;
  insertMoney(amount: number): void;
  cancel(): void;
}
export type { Product, Inventory, VendingMachineState };
