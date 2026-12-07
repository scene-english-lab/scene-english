"use client";

import { useState } from "react";
import type { ScenePack } from "@/lib/types";

type Msg = { role: "user" | "assistant"; content: string };

type Props = {
  scene: ScenePack;
  unlocked: boolean;
  onDone: () => void;
  onSkip: () => void;
};

export function RoleplayStage({ scene, unlocked, onDone, onSkip }: Props) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHints, setShowHints] = useState(true);

  if (!unlocked) {
    return (
      <div className="space-y-4">
        <p className="text-[var(--muted)]">
          先通过本场听力检查，再解锁情景对话。
        </p>
        <button type="button" className="btn-primary" onClick={onSkip}>
          跳到小结
        </button>
      </div>
    );
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setBusy(true);
    setError(null);
    const nextMessages: Msg[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");

    try {
      const res = await fetch("/api/roleplay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sceneId: scene.id, messages: nextMessages }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setError(data.error ?? "对话失败");
        setBusy(false);
        return;
      }
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch {
      setError("网络异常，请稍后重试");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-[var(--muted)]">
        你在「{scene.titleZh}」情景里练习。尽量用英语；卡住了可以点提示句。
      </p>

      {showHints && scene.roleplay && (
        <div className="flex flex-wrap gap-2">
          {scene.roleplay.hintPhrases.map((hint) => (
            <button
              key={hint}
              type="button"
              className="rounded-full border border-[var(--line)] px-3 py-1 text-sm"
              onClick={() => void send(hint)}
            >
              {hint}
            </button>
          ))}
          <button
            type="button"
            className="text-sm text-[var(--muted)] underline"
            onClick={() => setShowHints(false)}
          >
            隐藏提示
          </button>
        </div>
      )}

      <div className="min-h-48 space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4">
        {messages.length === 0 && (
          <p className="text-sm text-[var(--muted)]">
            先打个招呼，例如：Hello, a table for two, please.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={`${m.role}-${i}`}
            className={m.role === "user" ? "text-right" : "text-left"}
          >
            <span
              className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                m.role === "user"
                  ? "bg-[var(--accent)] text-white"
                  : "bg-white border border-[var(--line)]"
              }`}
            >
              {m.content}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>
      )}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        <input
          className="flex-1 rounded-xl border border-[var(--line)] bg-white px-3 py-2"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="用英语回复…"
          disabled={busy}
        />
        <button type="submit" className="btn-primary" disabled={busy}>
          发送
        </button>
      </form>

      <div className="flex gap-2">
        <button
          type="button"
          className="btn-primary"
          disabled={messages.filter((m) => m.role === "user").length < 2}
          onClick={onDone}
        >
          完成对话，去小结
        </button>
        <button type="button" className="btn-secondary" onClick={onSkip}>
          跳过对话
        </button>
      </div>
      {messages.filter((m) => m.role === "user").length < 2 && (
        <p className="text-sm text-[var(--muted)]">至少自己说两轮后才能标记完成。</p>
      )}
    </div>
  );
}
