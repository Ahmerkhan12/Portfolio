"use client";

import { useEffect, useState } from "react";
import { Chess, type PieceSymbol, type Square } from "chess.js";
import styles from "./PortfolioChess.module.css";

const names = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const symbols = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛", k: "♚" };
const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const promotions = ["q", "r", "b", "n"] as const;

function copyGame(game: Chess) {
  const copy = new Chess();
  for (const move of game.history()) copy.move(move);
  return copy;
}

function evaluate(game: Chess) {
  if (game.isCheckmate()) return game.turn() === "w" ? 100_000 : -100_000;
  if (game.isDraw()) return 0;
  return game.board().flat().reduce((score, piece, index) => {
    if (!piece) return score;
    const rank = Math.floor(index / 8);
    const file = index % 8;
    const center = 7 - Math.abs(rank - 3.5) - Math.abs(file - 3.5);
    return score + (piece.color === "b" ? 1 : -1) * (values[piece.type] + (piece.type === "k" ? 0 : center * 3));
  }, 0);
}

function playComputerMove(game: Chess) {
  const board = copyGame(game);
  let best;
  let bestScore = -Infinity;
  for (const move of board.moves({ verbose: true })) {
    board.move(move);
    let score = evaluate(board);
    const replies = board.moves({ verbose: true });
    if (replies.length && !board.isGameOver()) {
      score = Infinity;
      for (const reply of replies) {
        board.move(reply);
        score = Math.min(score, evaluate(board));
        board.undo();
      }
    }
    board.undo();
    if (score > bestScore) {
      best = move;
      bestScore = score;
    }
  }
  if (best) board.move(best);
  return board;
}

export default function PortfolioChess() {
  const [game, setGame] = useState(() => new Chess());
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const over = game.isGameOver();
  const thinking = game.turn() === "b" && !over;
  const legal = selected ? game.moves({ square: selected, verbose: true }) : [];

  useEffect(() => {
    if (!thinking) return;
    const timer = window.setTimeout(() => setGame(playComputerMove(game)), 160);
    return () => window.clearTimeout(timer);
  }, [game, thinking]);

  function move(from: Square, to: Square, piece?: PieceSymbol) {
    const next = copyGame(game);
    next.move({ from, to, promotion: piece });
    setGame(next);
    setSelected(null);
    setPromotion(null);
  }

  function choose(square: Square) {
    if (thinking || over || promotion) return;
    const target = legal.find((candidate) => candidate.to === square);
    if (target && selected) {
      if (target.promotion) setPromotion({ from: selected, to: square });
      else move(selected, square);
      return;
    }
    setSelected(game.get(square)?.color === "w" && square !== selected ? square : null);
  }

  const status = game.isCheckmate()
    ? (game.turn() === "b" ? "Checkmate. You win!" : "Checkmate. The computer wins.")
    : game.isStalemate() ? "Draw by stalemate."
    : game.isThreefoldRepetition() ? "Draw by repetition."
    : game.isInsufficientMaterial() ? "Draw by insufficient material."
    : game.isDraw() ? "Draw."
    : promotion ? "Choose a promotion piece."
    : thinking ? "Computer is thinking…"
    : game.isCheck() ? "Your king is in check." : "Your move. You’re playing White.";

  return (
    <section className="glass rounded-3xl p-5 sm:p-8" aria-labelledby="chess-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 id="chess-title" className="text-2xl font-bold">Play chess</h1>
        <button type="button" className="rounded-full border border-line px-4 py-2 text-sm hover:bg-tint" onClick={() => { setGame(new Chess()); setSelected(null); setPromotion(null); }}>New game</button>
      </div>
      <p className="mb-4 text-sm text-muted" role="status">{status}</p>
      {promotion && (
        <div className="mb-4 flex flex-wrap gap-2">
          {promotions.map((piece) => <button key={piece} type="button" className="rounded-lg border border-line px-3 py-2 capitalize hover:bg-tint" onClick={() => move(promotion.from, promotion.to, piece)}>{names[piece]}</button>)}
        </div>
      )}
      <div className={`${styles.board} mx-auto grid max-w-[30rem] grid-cols-8 overflow-hidden rounded-xl border-4 border-[#5c432b]`} aria-label="Chessboard">
        {game.board().flat().map((piece, index) => {
          const row = Math.floor(index / 8);
          const col = index % 8;
          const square = `${"abcdefgh"[col]}${8 - row}` as Square;
          const target = legal.some((candidate) => candidate.to === square);
          return (
            <button
              key={square}
              type="button"
              aria-label={`${square}${piece ? `, ${piece.color === "w" ? "White" : "Black"} ${names[piece.type]}` : ""}${target ? ", legal move" : ""}`}
              aria-pressed={square === selected}
              className={`${styles.square} ${(row + col) % 2 ? styles.darkSquare : ""} relative grid aspect-square min-w-0 place-items-center focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#243a52]`}
              onClick={() => choose(square)}
            >
              {col === 0 && <span aria-hidden="true" className={`${styles.coordinate} ${styles.rank}`}>{8 - row}</span>}
              {row === 7 && <span aria-hidden="true" className={`${styles.coordinate} ${styles.file}`}>{square[0]}</span>}
              {piece && <span aria-hidden="true" className={`${styles.piece} ${piece.color === "w" ? styles.whitePiece : styles.blackPiece}`}>{symbols[piece.type]}{"\uFE0E"}</span>}
              {target && <span aria-hidden="true" className={`${styles.target} ${piece ? styles.capture : ""}`} />}
            </button>
          );
        })}
      </div>
    </section>
  );
}
