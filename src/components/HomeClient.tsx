"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listSceneCategories, listSceneGroups, listScenes, recommendSceneId } from "@/lib/content";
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
    : (scenes[0]?.id ?? "subway");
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
          每天约 1 小时：学词 → 按旅程听 → 跟读。跟着真实流程一步步练开口。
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

      <div className="mb-3 flex items-end justify-between gap-3">
        <h3 className="font-display text-xl">场景目录</h3>
        <p className="text-sm text-[var(--muted)]">先选大类，再选具体场景</p>
      </div>

      {groups.map((group) => {
        if (group.scenes.length === 0) return null;
        const categories = listSceneCategories(group.groupId);
        const passed = progress
          ? group.scenes.filter(
              (scene) =>
                getSceneProgress(progress, scene.id).listeningPassL1,
            ).length
          : 0;

        return (
          <Link
            key={group.groupId}
            href={`/scenes/${group.groupId}`}
            className="mb-4 block rounded-3xl border border-[var(--line)] bg-[var(--panel)] p-5 transition-colors hover:border-[var(--accent)]"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h4 className="font-display text-2xl">{group.groupTitleZh}</h4>
              <span className="text-sm text-[var(--muted)]">
                {group.scenes.length} 个场景
              </span>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">
              已听过 {passed} 个
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <span
                  key={category.categoryId}
                  className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--muted)]"
                >
                  {category.categoryTitleZh} {category.scenes.length}
                </span>
              ))}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
