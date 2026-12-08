import type { Board } from "./board.js";
import type { Mark, winChecker } from "./type.js";

export class WinChecker implements winChecker {
  public hasWinner(board: Board, mark: Mark): boolean {
    const grid = board.getgrid();

    // Check rows
    for (let row = 0; row < 3; row++) {
      if (grid[row]!.every((cell) => cell === mark)) {
        return true;
      }
    }

    // Check columns
    for (let col = 0; col < 3; col++) {
      if (grid.every((row) => row[col] === mark)) {
        return true;
      }
    }

    // Main diagonal
    if (grid.every((row, index) => row[index] === mark)) {
      return true;
    }

    // Reverse diagonal
    if (grid.every((row, index) => row[2 - index] === mark)) {
      return true;
    }

    return false;
  }
}
