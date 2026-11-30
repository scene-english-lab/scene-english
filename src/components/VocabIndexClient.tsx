"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { listWordBankSections, tryLoadWordBank } from "@/lib/word-banks";
import { loadProgress } from "@/lib/progress";
import type { Progress } from "@/lib/types";

export function VocabIndexClient() {
  const [progress, setProgress] = useState<Progress | null>(null);
  const sections = listWordBankSections();

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
      <header className="mb-8">
        <p className="text-sm text-[var(--muted)]">
          <Link href="/" className="hover:text-[var(--ink)]">
            ← 返回首页
          </Link>
        </p>
        <h1 className="mt-3 font-display text-3xl tracking-tight">日常词库</h1>
        <p className="mt-2 text-[var(--muted)]">
          按类记单词，覆盖日常所见。建议按类加入复习，避免一次加太多。
        </p>
      </header>

      {sections.map((section) => (
        <section key={section.sectionId} className="mb-8">
          <h2 className="mb-3 font-display text-xl">{section.sectionTitleZh}</h2>
          <ul className="space-y-2">
            {section.banks.map((bank) => {
              const pack = tryLoadWordBank(bank.id);
              const total = pack?.items.length ?? bank.itemCount;
              let enrolled = 0;
              if (progress && pack) {
                for (const item of pack.items) {
                  if (progress.cards[item.id]) enrolled += 1;
                }
              }
              return (
                <li key={bank.id}>
                  <Link
                    href={`/vocab/${bank.id}`}
                    className="flex items-center justify-between rounded-2xl border border-[var(--line)] px-4 py-3 hover:border-[var(--accent)]"
                  >
                    <span className="font-medium">{bank.titleZh}</span>
                    <span className="text-sm text-[var(--muted)]">
                      {total === 0
                        ? "筹备中"
                        : progress
                          ? `已加入 ${enrolled}/${total}`
                          : `${total} 词`}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
