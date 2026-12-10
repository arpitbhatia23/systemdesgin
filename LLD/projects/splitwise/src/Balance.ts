export class Balance {
  constructor(
    public readonly debtorId: string,
    public readonly creditorId: string,
    public amount: number,
  ) {}
}
