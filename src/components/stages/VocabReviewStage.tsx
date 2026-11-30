"use client";

import { useState } from "react";
import type { SrsCard, SrsRating } from "@/lib/types";

type Props = {
  cards: SrsCard[];
  index: number;
  onRate: (rating: SrsRating) => void;
  onSkipAll: () => void;
};

export function VocabReviewStage({ cards, index, onRate, onSkipAll }: Props) {
  const [revealed, setRevealed] = useState(false);

  if (cards.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-[var(--muted)]">今天没有到期卡片。</p>
        <button type="button" className="btn-primary" onClick={onSkipAll}>
          进入下一步
        </button>
      </div>
    );
  }

  const card = cards[index];
  if (!card) {
    return (
      <div className="space-y-4">
        <p>本轮复习完成。</p>
        <button type="button" className="btn-primary" onClick={onSkipAll}>
          进入下一步
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-[var(--muted)]">
        复习 {index + 1} / {cards.length} — 先想中文意思，再翻面。
      </p>
      <button
        type="button"
        className="w-full rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 text-left"
        onClick={() => setRevealed(true)}
      >
        <p className="font-display text-2xl text-[var(--ink)]">{card.phrase}</p>
        {revealed ? (
          <p className="mt-3 text-lg text-[var(--accent)]">{card.glossZh}</p>
        ) : (
          <p className="mt-3 text-sm text-[var(--muted)]">点击显示中文</p>
        )}
      </button>
      {revealed && (
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["again", "忘了"],
              ["hard", "有点难"],
              ["good", "记得"],
              ["easy", "太熟了"],
            ] as const
          ).map(([rating, label]) => (
            <button
              key={rating}
              type="button"
              className="btn-secondary"
              onClick={() => {
                setRevealed(false);
                onRate(rating);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
