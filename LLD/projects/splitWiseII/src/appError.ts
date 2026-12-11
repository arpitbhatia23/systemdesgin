export class AppError extends Error {
  constructor(
    public message: string,
    public code: string = "VALIDATION_ERROR",
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
  }
}
