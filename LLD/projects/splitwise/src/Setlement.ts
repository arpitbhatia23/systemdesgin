export class Settlement {
  constructor(
    public readonly id: string,
    public readonly debtorId: string,
    public readonly creditorId: string,
    public readonly amount: number,
    public readonly createdAt: Date = new Date(),
  ) {}
}
