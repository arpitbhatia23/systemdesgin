import type { Board } from "./board.js";

export enum Mark {
  X = "X",
  O = "O",
}

export type Cell = Mark | null;

export interface winChecker {
  hasWinner(Board: Board, mark: Mark): boolean;
}

export enum GameStatus {
  IN_PROGRESS = "IN_PROGRESS",
  X_WON = "X_WON",
  O_WON = "O_WON",
  DRAW = "DRAW",
}
