import { AppError } from "./appError.js";

export class ErrorHandler {
  public static execute<T>(action: () => T): T | undefined {
    try {
      return action();
    } catch (error) {
      if (error instanceof AppError) {
        console.log(`❌ ${error.message}`);
      } else if (error instanceof Error) {
        console.error(`❌ ${error.message}`);
      } else {
        console.error("❌ Something went wrong");
      }

      return undefined;
    }
  }
}
