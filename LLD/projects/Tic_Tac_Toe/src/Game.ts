import { Board } from "./board.js";
import type { Player } from "./player.js";
import { GameStatus, Mark, type winChecker } from "./type.js";

export class Game {
  private board = new Board();
  private CurrentPlayerIndex: 0 | 1 = 0;
  public gameStatus = GameStatus.IN_PROGRESS;
  constructor(
    private readonly players: [Player, Player],
    private readonly winChecker: winChecker,
  ) {
    if (players[0].mark === players[1].mark) {
      throw new Error("Players must have different marks.");
    }
  }

  public currentPlayer(): Player {
    return this.players[this.CurrentPlayerIndex];
  }
  public getStatus(): GameStatus {
    return this.gameStatus;
  }
  public getBoard(): Board {
    return this.board;
  }

  public makeMove(row: number, column: number): GameStatus {
    if (this.gameStatus !== GameStatus.IN_PROGRESS) {
      throw new Error("The game has already ended.");
    }

    if (!this.board.isVaildMove(row, column)) {
      throw new Error("Invalid or occupied square.");
    }

    const player: Player = this.currentPlayer();

    this.board.placeMark(row, column, player.mark);

    if (this.winChecker.hasWinner(this.board, player.mark)) {
      this.gameStatus =
        player.mark === Mark.X ? GameStatus.X_WON : GameStatus.O_WON;
    } else if (this.board.isFull()) {
      this.gameStatus = GameStatus.DRAW;
    } else {
      this.switchPlayer();
    }

    return this.gameStatus;
  }

  private switchPlayer(): void {
    this.CurrentPlayerIndex = this.CurrentPlayerIndex === 0 ? 1 : 0;
  }

  reset(): void {
    this.board.reset();
    this.CurrentPlayerIndex = 0;
    this.gameStatus = GameStatus.IN_PROGRESS;
  }
}
