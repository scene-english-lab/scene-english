"use client";

import Link from "next/link";
import type { ScenePack } from "@/lib/types";

type Props = {
  scene: ScenePack;
  addedCount: number;
  listeningPassed: boolean;
  roleplayDone: boolean;
};

export function SummaryStage({
  scene,
  addedCount,
  listeningPassed,
  roleplayDone,
}: Props) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6">
        <h2 className="font-display text-2xl">今日收工 · {scene.titleZh}</h2>
        <ul className="mt-4 space-y-2 text-[var(--ink)]">
          <li>听力闯关：{listeningPassed ? "已通过" : "未通过（明天可再练）"}</li>
          <li>情景对话：{roleplayDone ? "已完成" : "未完成"}</li>
          <li>新进入复习库：{addedCount} 条</li>
        </ul>
      </div>
      <Link href="/" className="btn-primary inline-flex">
        回首页
      </Link>
    </div>
  );
}
