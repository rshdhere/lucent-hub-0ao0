"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  type Board,
  type GameMode,
  type Player,
  createEmptyBoard,
  getBestCpuMove,
  getWinner,
} from "@/lib/game";

type Scores = { X: number; O: number; draws: number };

function statusMessage(
  winner: ReturnType<typeof getWinner>["winner"],
  current: Player,
  mode: GameMode,
  thinking: boolean,
): string {
  if (winner === "draw") return "It's a draw!";
  if (winner === "X") return mode === "cpu" ? "You win!" : "Player X wins!";
  if (winner === "O") return mode === "cpu" ? "CPU wins!" : "Player O wins!";
  if (thinking) return "CPU is thinking…";
  if (mode === "cpu") {
    return current === "X" ? "Your turn (X)" : "CPU's turn (O)";
  }
  return `Player ${current}'s turn`;
}

export function TicTacToe() {
  const [board, setBoard] = useState<Board>(createEmptyBoard);
  const [current, setCurrent] = useState<Player>("X");
  const [mode, setMode] = useState<GameMode>("pvp");
  const [scores, setScores] = useState<Scores>({ X: 0, O: 0, draws: 0 });
  const [thinking, setThinking] = useState(false);
  const scoredRef = useRef(false);

  const { winner, line } = useMemo(() => getWinner(board), [board]);
  const gameOver = winner !== null;

  const applyMove = useCallback((index: number, player: Player) => {
    setBoard((prev) => {
      if (prev[index] !== null) return prev;
      const next = [...prev];
      next[index] = player;
      return next;
    });
    setCurrent(player === "X" ? "O" : "X");
  }, []);

  const handleCellClick = (index: number) => {
    if (gameOver || board[index] !== null || thinking) return;
    if (mode === "cpu" && current !== "X") return;
    applyMove(index, current);
  };

  const handleCellKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    let next = index;

    if (event.key === "ArrowRight") next = row * 3 + ((col + 1) % 3);
    else if (event.key === "ArrowLeft") next = row * 3 + ((col + 2) % 3);
    else if (event.key === "ArrowDown") next = ((row + 1) % 3) * 3 + col;
    else if (event.key === "ArrowUp") next = ((row + 2) % 3) * 3 + col;
    else return;

    event.preventDefault();
    const target = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
      '[role="gridcell"]',
    )?.[next];
    target?.focus();
  };

  useEffect(() => {
    if (mode !== "cpu" || gameOver || current !== "O") return;

    setThinking(true);
    const timer = window.setTimeout(() => {
      const move = getBestCpuMove(board);
      if (move >= 0) applyMove(move, "O");
      setThinking(false);
    }, 420);

    return () => {
      window.clearTimeout(timer);
      setThinking(false);
    };
  }, [mode, gameOver, current, board, applyMove]);

  useEffect(() => {
    if (!winner || scoredRef.current) return;
    scoredRef.current = true;
    setScores((prev) => {
      if (winner === "draw") return { ...prev, draws: prev.draws + 1 };
      return { ...prev, [winner]: prev[winner] + 1 };
    });
  }, [winner]);

  const resetBoard = () => {
    setBoard(createEmptyBoard());
    setCurrent("X");
    setThinking(false);
    scoredRef.current = false;
  };

  const switchMode = (nextMode: GameMode) => {
    setMode(nextMode);
    setBoard(createEmptyBoard());
    setCurrent("X");
    setThinking(false);
    scoredRef.current = false;
    setScores({ X: 0, O: 0, draws: 0 });
  };

  const resetScores = () => {
    setScores({ X: 0, O: 0, draws: 0 });
    resetBoard();
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-8">
      <header className="w-full text-center">
        <p className="mb-2 text-sm font-medium tracking-[0.2em] text-sky-300/80 uppercase">
          Lucent Hub
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
          Tic-Tac-Toe
        </h1>
        <p className="mt-3 text-sm text-slate-400 sm:text-base">
          Classic three-in-a-row — play a friend or challenge the CPU.
        </p>
      </header>

      <div
        className="flex w-full rounded-xl border border-slate-700/80 bg-slate-900/60 p-1"
        role="tablist"
        aria-label="Game mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "pvp"}
          onClick={() => switchMode("pvp")}
          className={cn(
            "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70",
            mode === "pvp"
              ? "bg-slate-700 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200",
          )}
        >
          Two Players
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "cpu"}
          onClick={() => switchMode("cpu")}
          className={cn(
            "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70",
            mode === "cpu"
              ? "bg-slate-700 text-white shadow-sm"
              : "text-slate-400 hover:text-slate-200",
          )}
        >
          vs CPU
        </button>
      </div>

      <div
        className="grid w-full grid-cols-3 gap-3 text-center"
        aria-label="Scoreboard"
      >
        <ScoreCard
          label={mode === "cpu" ? "You (X)" : "Player X"}
          value={scores.X}
          accent="text-sky-300"
        />
        <ScoreCard label="Draws" value={scores.draws} accent="text-slate-300" />
        <ScoreCard
          label={mode === "cpu" ? "CPU (O)" : "Player O"}
          value={scores.O}
          accent="text-amber-300"
        />
      </div>

      <p
        className={cn(
          "min-h-7 text-lg font-medium",
          winner === "X" && "text-sky-300",
          winner === "O" && "text-amber-300",
          winner === "draw" && "text-slate-300",
          !winner && "text-slate-200",
        )}
        aria-live="polite"
      >
        {statusMessage(winner, current, mode, thinking)}
      </p>

      <div
        className="grid grid-cols-3 gap-3 rounded-2xl border border-slate-700/70 bg-slate-900/80 p-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] sm:gap-4 sm:p-4"
        role="grid"
        aria-label="Tic-tac-toe board"
      >
        {board.map((cell, index) => {
          const isWinning = line?.includes(index) ?? false;
          const disabled =
            gameOver || cell !== null || thinking || (mode === "cpu" && current !== "X");

          return (
            <button
              key={index}
              type="button"
              role="gridcell"
              aria-label={
                cell
                  ? `Cell ${index + 1}, ${cell}`
                  : `Cell ${index + 1}, empty`
              }
              disabled={disabled}
              onClick={() => handleCellClick(index)}
              onKeyDown={(event) => handleCellKeyDown(event, index)}
              className={cn(
                "flex size-20 items-center justify-center rounded-xl border text-4xl font-bold transition-all sm:size-24 sm:text-5xl",
                "border-slate-600/80 bg-slate-800/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900",
                !disabled && "hover:border-slate-500 hover:bg-slate-700/90 cursor-pointer",
                disabled && "cursor-default",
                isWinning && "border-emerald-400/80 bg-emerald-500/15 ring-1 ring-emerald-400/40",
                cell === "X" && "text-sky-300",
                cell === "O" && "text-amber-300",
              )}
            >
              {cell}
            </button>
          );
        })}
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-3">
        <Button
          type="button"
          size="lg"
          onClick={resetBoard}
          className="min-w-32 bg-sky-500 text-slate-950 hover:bg-sky-400"
        >
          New Round
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          onClick={resetScores}
          className="min-w-32 border-slate-600 bg-transparent text-slate-200 hover:bg-slate-800 hover:text-white"
        >
          Reset Scores
        </Button>
      </div>

      <p className="max-w-sm text-center text-xs leading-relaxed text-slate-500">
        Get three in a row to win. Use arrow keys to move between cells, then
        Enter or Space to place a mark.
      </p>
    </div>
  );
}

function ScoreCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 px-3 py-3">
      <p className="text-xs tracking-wide text-slate-400 uppercase">{label}</p>
      <p className={cn("mt-1 text-2xl font-semibold tabular-nums", accent)}>
        {value}
      </p>
    </div>
  );
}
