export class Settlement {
  public id: string = crypto.randomUUID();
  public createdAt: Date = new Date();
  constructor(
    public debitorId: string,
    public CerditorId: string,
    public amount: number,
  ) {}
}
