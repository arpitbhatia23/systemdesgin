# Tic-Tac-Toe LLD

## Functional Requirements

1. The game supports two players: Player X and Player O.
2. The game board is a 3×3 grid.
3. Players take turns placing their symbol in an empty cell.
4. A player cannot place a symbol in an occupied cell.
5. A player wins by completing:
   - Any row
   - Any column
   - Either diagonal
6. The game ends when a player wins.
7. If all cells are filled and no player wins, the game ends in a draw.
8. The game should reject invalid moves.
9. Players cannot make moves after the game has ended.
10. The game should provide an interactive CLI.

## Non-Functional Requirements

1. Game logic should be independent of the CLI.
2. The code should be easy to test.
3. Classes should have clear responsibilities.
4. The design should support adding features later,
   such as replaying the game or changing board size.

## Out of Scope

1. Online multiplayer
2. AI opponent
3. Persistent game history
4. Graphical user interface
