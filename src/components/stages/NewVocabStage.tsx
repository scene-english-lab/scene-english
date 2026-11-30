"use client";

import type { VocabItem } from "@/lib/types";
import { speak } from "@/lib/tts";

type Props = {
  items: VocabItem[];
  onDone: () => void;
};

export function NewVocabStage({ items, onDone }: Props) {
  return (
    <div className="space-y-5">
      <p className="text-sm text-[var(--muted)]">先把本场高频表达过一遍，点句子可听读音。</p>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="w-full rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 text-left transition hover:border-[var(--accent)]"
              onClick={() => void speak(item.example, 0.85)}
            >
              <div className="font-display text-lg text-[var(--ink)]">{item.phrase}</div>
              <div className="mt-1 text-[var(--accent)]">{item.glossZh}</div>
              <div className="mt-2 text-sm text-[var(--muted)]">{item.example}</div>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn-primary" onClick={onDone}>
        去听对话
      </button>
    </div>
  );
}
