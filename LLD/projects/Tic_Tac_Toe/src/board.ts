import type { Cell, Mark } from "./type.js";

export class Board {
  private grid: Cell[][] = Array.from({ length: 3 }, () =>
    Array<Cell>(3).fill(null),
  );
  public isVaildMove(row: number, column: number): boolean {
    if (
      !Number.isInteger(row) ||
      !Number.isInteger(column) ||
      row < 0 ||
      row >= 3 ||
      column < 0 ||
      column >= 3
    ) {
      return false;
    }
    return this.grid[row]![column] == null;
  }

  public placeMark(row: number, column: number, mark: Mark): void {
    if (!this.isVaildMove(row, column)) {
      throw new Error("invalid move");
    }
    this.grid[row]![column] = mark;
  }

  public isFull(): boolean {
    return this.grid.every((row) => row.every((cell) => cell !== null));
  }

  public getgrid(): readonly (readonly Cell[])[] {
    return this.grid;
  }
  display(): void {
    console.log("\n   1   2   3");

    for (let row = 0; row < 3; row++) {
      const cells = this.grid[row]!.map((cell) => cell ?? " ");

      console.log(`${row + 1}  ${cells[0]} | ${cells[1]} | ${cells[2]}`);

      if (row < 2) {
        console.log("  ---+---+---");
      }
    }

    console.log();
  }
  reset(): void {
    this.grid = Array.from({ length: 3 }, () => Array<Cell>(3).fill(null));
  }
}
