import * as p from "@clack/prompts";
import { Game } from "./Game.js";
import { Player } from "./player.js";
import { WinChecker } from "./winChecker.js";
import { GameStatus, Mark } from "./type.js";

type SquareOption = {
  value: string;
  label: string;
};

export class TicTacToeCLI {
  async start(): Promise<void> {
    const players: [Player, Player] = [
      new Player("Player X", Mark.X),
      new Player("Player O", Mark.O),
    ];
    const game = new Game(players, new WinChecker());

    p.intro("Tic-Tac-Toe");

    while (game.getStatus() === GameStatus.IN_PROGRESS) {
      this.showBoard(game);
      const player = game.currentPlayer();

      const selectedSquare = await p.select({
        message: `${player.name} (${player.mark}), choose a square`,
        options: this.getAvailableSquares(game),
      });

      if (p.isCancel(selectedSquare)) {
        p.outro("Game cancelled.");
        return;
      }

      const [row, column] = selectedSquare.split(",").map(Number);

      try {
        game.makeMove(row!, column!);
      } catch (error) {
        p.log.error(error instanceof Error ? error.message : "Invalid move.");
      }
    }

    this.showBoard(game);
    this.showResult(game);
  }

  private getAvailableSquares(game: Game): SquareOption[] {
    return game
      .getBoard()
      .getgrid()
      .flatMap((row, rowIndex) =>
        row.flatMap((cell, columnIndex) =>
          cell === null
            ? [
                {
                  value: `${rowIndex},${columnIndex}`,
                  label: `Row ${rowIndex + 1}, column ${columnIndex + 1}`,
                },
              ]
            : [],
        ),
      );
  }

  private showBoard(game: Game): void {
    game.getBoard().display();
  }

  private showResult(game: Game): void {
    if (game.getStatus() === GameStatus.DRAW) {
      p.outro("It's a draw!");
      return;
    }

    p.outro(
      `${game.currentPlayer().name} (${game.currentPlayer().mark}) wins!`,
    );
  }
}
