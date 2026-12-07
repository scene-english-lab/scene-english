"use client";

import { useMemo, useState } from "react";
import type { DialogueTurn, ListeningCheck, ScenePack } from "@/lib/types";
import { getTtsStatus, speak, speakLines, stopSpeaking } from "@/lib/tts";

type Props = {
  scene: ScenePack;
  onPass: () => void;
  onContinueWithoutPass: () => void;
};

export function ListenStage({ scene, onPass, onContinueWithoutPass }: Props) {
  const [stepIndex, setStepIndex] = useState(0);
  const [showText, setShowText] = useState(true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const tts = useMemo(() => getTtsStatus(), []);

  const step = scene.steps[stepIndex];
  const score = scene.listeningChecks.reduce((acc, check) => {
    return acc + (answers[check.id] === check.answerIndex ? 1 : 0);
  }, 0);

  const allAnswered = scene.listeningChecks.every(
    (c) => answers[c.id] !== undefined,
  );
  const passed =
    submitted && score >= Math.ceil(scene.listeningChecks.length * 0.8);

  async function playStep(rate: number) {
    if (!step) return;
    stopSpeaking();
    await speakLines(
      step.turns.map((t) => t.text),
      rate,
    );
  }

  async function playAll(rate: number) {
    stopSpeaking();
    const lines = scene.steps.flatMap((s) => s.turns.map((t) => t.text));
    await speakLines(lines, rate);
  }

  async function playLine(turn: DialogueTurn, rate = 0.85) {
    stopSpeaking();
    await speak(turn.text, rate);
  }

  function submitChecks() {
    setSubmitted(true);
  }

  return (
    <div className="space-y-6">
      {!tts.available && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {tts.reason}。你可以先看文本练习听力题。
        </p>
      )}

      {step && (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5">
          <p className="text-sm text-[var(--muted)]">
            步骤 {stepIndex + 1} / {scene.steps.length}
          </p>
          {step.chapterZh && (
            <p className="mt-1 text-sm font-medium text-[var(--accent)]">
              {step.chapterZh}
            </p>
          )}
          <h3 className="mt-1 font-display text-xl">{step.titleZh}</h3>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => void playStep(0.75)}
            >
              慢速听本步
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => void playStep(0.95)}
            >
              常速听本步
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => void playAll(0.85)}
            >
              听全程
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowText((v) => !v)}
            >
              {showText ? "隐藏文本" : "显示文本"}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => stopSpeaking()}
            >
              停止
            </button>
          </div>

          {showText && (
            <ol className="mt-4 space-y-3">
              {step.turns.map((turn, i) => (
                <li key={`${step.id}-${i}`}>
                  <button
                    type="button"
                    className="w-full rounded-xl border border-transparent px-2 py-2 text-left hover:border-[var(--line)] hover:bg-white/60"
                    onClick={() => void playLine(turn)}
                  >
                    <span className="font-medium text-[var(--accent)]">
                      {turn.speaker}:{" "}
                    </span>
                    <span className="font-display">{turn.text}</span>
                    <div className="text-sm text-[var(--muted)]">
                      {turn.glossZh}
                    </div>
                    <div className="mt-1 text-xs text-[var(--muted)]">
                      点击朗读
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-secondary"
              disabled={stepIndex <= 0}
              onClick={() => {
                stopSpeaking();
                setStepIndex((i) => Math.max(0, i - 1));
              }}
            >
              上一步
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={stepIndex >= scene.steps.length - 1}
              onClick={() => {
                stopSpeaking();
                setStepIndex((i) => Math.min(scene.steps.length - 1, i + 1));
              }}
            >
              下一步
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="font-display text-xl">听力检查</h3>
        {scene.listeningChecks.map((check) => (
          <CheckItem
            key={check.id}
            check={check}
            value={answers[check.id]}
            showResult={submitted}
            onChange={(value) =>
              setAnswers((prev) => ({ ...prev, [check.id]: value }))
            }
          />
        ))}
      </div>

      {!submitted ? (
        <button
          type="button"
          className="btn-primary"
          disabled={!allAnswered}
          onClick={submitChecks}
        >
          提交检查
        </button>
      ) : (
        <div className="space-y-3">
          <p>
            正确 {score}/{scene.listeningChecks.length}
            {passed ? " — 听力过关" : " — 未达标：仍可去跟读"}
          </p>
          <div className="flex flex-wrap gap-2">
            {passed ? (
              <button type="button" className="btn-primary" onClick={onPass}>
                进入跟读
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setSubmitted(false);
                    setAnswers({});
                  }}
                >
                  重做检查
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={onContinueWithoutPass}
                >
                  先去跟读
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CheckItem({
  check,
  value,
  showResult,
  onChange,
}: {
  check: ListeningCheck;
  value: number | undefined;
  showResult: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <fieldset className="rounded-2xl border border-[var(--line)] p-4">
      <legend className="px-1 text-sm text-[var(--muted)]">{check.promptZh}</legend>
      <div className="mt-2 flex flex-col gap-2">
        {check.options.map((option, index) => {
          const selected = value === index;
          const correct = index === check.answerIndex;
          let className = "rounded-xl border px-3 py-2 text-left";
          if (showResult && correct)
            className += " border-emerald-500 bg-emerald-50";
          else if (showResult && selected && !correct)
            className += " border-rose-400 bg-rose-50";
          else if (selected)
            className += " border-[var(--accent)] bg-[var(--panel)]";
          else className += " border-[var(--line)]";

          return (
            <button
              key={option}
              type="button"
              className={className}
              onClick={() => onChange(index)}
              disabled={showResult}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
