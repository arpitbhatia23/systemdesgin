import type { PaymentMethod } from "./type.js";

class Upi implements PaymentMethod {
  public pay(amount: number) {
    console.log("payment process by upi");
    return { sucess: true, amount: amount };
  }
}
class Card implements PaymentMethod {
  public pay(amount: number) {
    console.log("payment process by card");

    return { sucess: true, amount: amount };
  }
}
class Cash implements PaymentMethod {
  public pay(amount: number) {
    console.log("payment process by cash");

    return { sucess: true, amount: amount };
  }
}

export class Payment {
  constructor(public startegy: PaymentMethod) {}
  public process(amount: number) {
    return this.startegy.pay(amount);
  }
}

export { Upi, Card, Cash };
