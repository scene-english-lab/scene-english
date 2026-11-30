"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { enrollBankItems } from "@/lib/word-banks";
import { loadProgress, saveProgress } from "@/lib/progress";
import { speak } from "@/lib/tts";
import type { Progress, WordBank } from "@/lib/types";

type Props = {
  bank: WordBank;
};

export function VocabBankClient({ bank }: Props) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const enrolled = progress
    ? bank.items.filter((i) => progress.cards[i.id]).length
    : 0;
  const pending = bank.items.length - enrolled;

  function onEnroll() {
    const base = progress ?? loadProgress();
    const { progress: next, added } = enrollBankItems(base, bank);
    saveProgress(next);
    setProgress(next);
    setMessage(added > 0 ? `已加入 ${added} 个词` : "这些词都已在复习里了");
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
      <header className="mb-6">
        <p className="text-sm text-[var(--muted)]">
          <Link href="/vocab" className="hover:text-[var(--ink)]">
            ← 词库分类
          </Link>
        </p>
        <h1 className="mt-3 font-display text-3xl tracking-tight">{bank.titleZh}</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          共 {bank.items.length} 词
          {progress ? ` · 已加入 ${enrolled}/${bank.items.length}` : ""}
        </p>
        <button
          type="button"
          className="btn-primary mt-4"
          onClick={onEnroll}
          disabled={pending === 0 && progress !== null}
        >
          将未加入的词加入复习
        </button>
        {message && (
          <p className="mt-2 text-sm text-[var(--accent)]">{message}</p>
        )}
      </header>

      <ul className="space-y-2">
        {bank.items.map((item) => {
          const inSrs = Boolean(progress?.cards[item.id]);
          return (
            <li key={item.id}>
              <button
                type="button"
                className="w-full rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 text-left hover:border-[var(--accent)]"
                onClick={() => void speak(item.example || item.phrase, 0.9)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display text-lg">{item.phrase}</div>
                    <div className="mt-1 text-[var(--accent)]">{item.glossZh}</div>
                    <div className="mt-2 text-sm text-[var(--muted)]">
                      {item.example}
                    </div>
                  </div>
                  {inSrs && (
                    <span className="shrink-0 text-xs text-[var(--muted)]">已加入</span>
                  )}
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
