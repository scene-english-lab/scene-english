import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SessionRunner } from "@/components/SessionRunner";
import { listScenes, tryLoadScene } from "@/lib/content";

type Props = {
  params: Promise<{ sceneId: string }>;
};

export function generateStaticParams() {
  return listScenes().map((s) => ({ sceneId: s.id }));
}

async function SessionBody({ params }: Props) {
  const { sceneId } = await params;
  const scene = tryLoadScene(sceneId);
  if (!scene) notFound();

  return <SessionRunner scene={scene} />;
}

export default function SessionPage({ params }: Props) {
  return (
    <main className="flex-1">
      <div className="border-b border-[var(--line)] px-4 py-3">
        <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--ink)]">
          ← 返回首页
        </Link>
      </div>
      <Suspense fallback={<div className="p-8 text-[var(--muted)]">加载练习中…</div>}>
        <SessionBody params={params} />
      </Suspense>
    </main>
  );
}
