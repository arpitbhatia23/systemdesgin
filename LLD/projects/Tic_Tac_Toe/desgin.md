```mermaid
classDiagram
class ticTacToeCli{
    start()
    getAvailableSquares()
    showBoard()
    showResult()
}
    class Game {
        -board: Board
        -players: Player[]
        -winChecker: WinChecker
        -gameStatus: GameStatus
        +makeMove(row, column)
        +reset()
    }

    class Board {
        +isValidMove(row, column)
        +placeMark(row, column, mark)
        +isFull()
    }

    class Player {
        name
        mark
    }


    class WinChecker {
        <<interface>>
        +hasWinner(board, mark)
    }

    class ClassicWinChecker
    ticTacToeCli*--Game
    Game *-- Board
    Game o-- Player
    Game --> WinChecker

    WinChecker <|.. ClassicWinChecker
```
