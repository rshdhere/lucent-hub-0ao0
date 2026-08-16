export type Player = "X" | "O";
export type CellValue = Player | null;
export type Board = CellValue[];
export type GameMode = "pvp" | "cpu";
export type Winner = Player | "draw" | null;

export const WIN_LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createEmptyBoard(): Board {
  return Array.from({ length: 9 }, () => null);
}

export function getWinner(board: Board): {
  winner: Winner;
  line: number[] | null;
} {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }

  if (board.every((cell) => cell !== null)) {
    return { winner: "draw", line: null };
  }

  return { winner: null, line: null };
}

export function getAvailableMoves(board: Board): number[] {
  return board
    .map((cell, index) => (cell === null ? index : -1))
    .filter((index) => index !== -1);
}

/** Minimax CPU that plays as O against human X. */
export function getBestCpuMove(board: Board): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  let bestScore = -Infinity;
  let bestMove = available[0];

  for (const move of available) {
    const next = [...board];
    next[move] = "O";
    const score = minimax(next, false);
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}

function minimax(board: Board, isMaximizing: boolean): number {
  const { winner } = getWinner(board);
  if (winner === "O") return 10;
  if (winner === "X") return -10;
  if (winner === "draw") return 0;

  const available = getAvailableMoves(board);

  if (isMaximizing) {
    let best = -Infinity;
    for (const move of available) {
      const next = [...board];
      next[move] = "O";
      best = Math.max(best, minimax(next, false));
    }
    return best;
  }

  let best = Infinity;
  for (const move of available) {
    const next = [...board];
    next[move] = "X";
    best = Math.min(best, minimax(next, true));
  }
  return best;
}
