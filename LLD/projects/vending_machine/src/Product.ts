import type { Product as IProduct } from "./types.js";
export class Product implements IProduct {
  constructor(
    public name: string,
    public price: number,
    public productCode: string,
    public quantity: number,
  ) {}
}
