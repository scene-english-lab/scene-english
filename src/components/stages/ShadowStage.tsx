"use client";

import { useMemo, useState } from "react";
import type { JourneyStep } from "@/lib/types";
import { speak, stopSpeaking } from "@/lib/tts";

type Props = {
  steps: JourneyStep[];
  onDone: () => void;
};

type FlatLine = {
  chapterZh?: string;
  stepTitleZh: string;
  stepIndex: number;
  speaker: string;
  text: string;
  glossZh: string;
};

export function ShadowStage({ steps, onDone }: Props) {
  const lines = useMemo<FlatLine[]>(
    () =>
      steps.flatMap((step, stepIndex) =>
        step.turns.map((turn) => ({
          chapterZh: step.chapterZh,
          stepTitleZh: step.titleZh,
          stepIndex,
          speaker: turn.speaker,
          text: turn.text,
          glossZh: turn.glossZh,
        })),
      ),
    [steps],
  );
  const [index, setIndex] = useState(0);
  const line = lines[index];

  if (!line) {
    return (
      <button type="button" className="btn-primary" onClick={onDone}>
        完成跟读
      </button>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-[var(--muted)]">
        跟读 {index + 1} / {lines.length}
        {line.chapterZh ? ` · ${line.chapterZh}` : ""} — 步骤{" "}
        {line.stepIndex + 1}：{line.stepTitleZh}
      </p>
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6">
        <div className="text-sm text-[var(--accent)]">{line.speaker}</div>
        <p className="mt-2 font-display text-2xl leading-snug">{line.text}</p>
        <p className="mt-3 text-[var(--muted)]">{line.glossZh}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => void speak(line.text, 0.85)}
        >
          播放
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => stopSpeaking()}
        >
          停止
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            stopSpeaking();
            if (index >= lines.length - 1) onDone();
            else setIndex((i) => i + 1);
          }}
        >
          {index >= lines.length - 1 ? "完成跟读" : "下一句"}
        </button>
      </div>
    </div>
  );
}
