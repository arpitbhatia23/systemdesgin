import type { PaymentMethod, PaymentResult } from "./type.js";

class Upi implements PaymentMethod {
  public pay(amount: number): PaymentResult {
    console.log("payment process by upi");
    return { success: true, amount: amount };
  }
}
class Card implements PaymentMethod {
  public pay(amount: number): PaymentResult {
    console.log("payment process by card");

    return { success: true, amount: amount };
  }
}
class Cash implements PaymentMethod {
  public pay(amount: number): PaymentResult {
    console.log("payment process by cash");

    return { success: true, amount: amount };
  }
}

export class Payment {
  constructor(public startegy: PaymentMethod) {}
  public process(amount: number): PaymentResult {
    return this.startegy.pay(amount);
  }
}

export { Upi, Card, Cash };
