"use client";

import { useState } from "react";
import type { DialogueTurn } from "@/lib/types";
import { speak, stopSpeaking } from "@/lib/tts";

type Props = {
  dialogue: DialogueTurn[];
  onDone: () => void;
};

export function ShadowStage({ dialogue, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const turn = dialogue[index];

  if (!turn) {
    return (
      <button type="button" className="btn-primary" onClick={onDone}>
        完成跟读
      </button>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-[var(--muted)]">
        跟读 {index + 1} / {dialogue.length} — 先听，再自己说一遍，然后下一句。
      </p>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6">
        <div className="text-sm text-[var(--accent)]">{turn.speaker}</div>
        <p className="mt-2 font-display text-2xl leading-snug">{turn.text}</p>
        <p className="mt-3 text-[var(--muted)]">{turn.glossZh}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => void speak(turn.text, 0.85)}
        >
          播放
        </button>
        <button type="button" className="btn-secondary" onClick={() => stopSpeaking()}>
          停止
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            stopSpeaking();
            if (index >= dialogue.length - 1) onDone();
            else setIndex((i) => i + 1);
          }}
        >
          {index >= dialogue.length - 1 ? "完成跟读" : "下一句"}
        </button>
      </div>
    </div>
  );
}
