"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listSceneGroups, listScenes, recommendSceneId } from "@/lib/content";
import { getSceneProgress, loadProgress } from "@/lib/progress";
import type { Progress } from "@/lib/types";

export function HomeClient() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const groups = listSceneGroups();
  const scenes = listScenes();

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const streak = progress?.streakDays ?? 0;
  const recommendedId = progress
    ? recommendSceneId(progress)
    : (scenes[0]?.id ?? "morning-routine");
  const recommended = scenes.find((s) => s.id === recommendedId) ?? scenes[0];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-10">
      <header className="mb-10">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
          Scene English
        </p>
        <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight text-[var(--ink)]">
          按场景练口语
        </h1>
        <p className="mt-3 max-w-md text-[var(--muted)]">
          每天约 1 小时：学词 → 听 → 跟读 → 情景对话。从起床到下班，按一天场景推进。
        </p>
        <Link
          href="/vocab"
          className="mt-4 inline-flex text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
        >
          日常词库 · 按类记单词
        </Link>
      </header>

      <section className="mb-8 rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-[var(--muted)]">今日推荐</p>
            <h2 className="font-display text-2xl">
              {recommended?.titleZh ?? "开始练习"}
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)]">连续学习 {streak} 天</p>
        </div>
        {recommended && (
          <Link
            href={`/session/${recommended.id}`}
            className="btn-primary mt-5 inline-flex"
          >
            开始今日练习
          </Link>
        )}
      </section>

      {groups.map((group) =>
        group.scenes.length === 0 ? null : (
          <section key={group.groupId} className="mb-8">
            <h3 className="mb-3 font-display text-xl">{group.groupTitleZh}</h3>
            <ul className="space-y-2">
              {group.scenes.map((scene) => {
                const sp = progress
                  ? getSceneProgress(progress, scene.id)
                  : null;
                const ticks = sp
                  ? [
                      sp.listeningPassL1 ? "听" : null,
                      sp.roleplayDone ? "说" : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")
                  : "";

                return (
                  <li
                    key={scene.id}
                    className="flex items-center justify-between rounded-2xl border border-[var(--line)] px-4 py-3"
                  >
                    <div>
                      <div className="font-medium">{scene.titleZh}</div>
                      <div className="text-sm text-[var(--muted)]">
                        {scene.playable ? ticks || "未开始" : "即将推出"}
                      </div>
                    </div>
                    {scene.playable ? (
                      <Link
                        href={`/session/${scene.id}`}
                        className="text-sm font-medium text-[var(--accent)]"
                      >
                        进入
                      </Link>
                    ) : (
                      <span className="text-sm text-[var(--muted)]">锁定</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ),
      )}
    </div>
  );
}
