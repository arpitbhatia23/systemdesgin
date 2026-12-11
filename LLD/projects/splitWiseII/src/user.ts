export class User {
  public id: string = crypto.randomUUID();
  constructor(
    public name: string,
    public email: string,
  ) {}
}
