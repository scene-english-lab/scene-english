import Link from "next/link";
import { notFound } from "next/navigation";
import { listSceneCategories, listSceneGroups } from "@/lib/content";

type Props = {
  params: Promise<{ groupId: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return listSceneGroups().map((group) => ({ groupId: group.groupId }));
}

export default async function SceneCategoryPage({ params }: Props) {
  const { groupId } = await params;
  const group = listSceneGroups().find((g) => g.groupId === groupId);
  if (!group) notFound();

  const categories = listSceneCategories(group.groupId);

  return (
    <main className="flex-1">
      <div className="border-b border-[var(--line)] px-4 py-3">
        <Link
          href="/"
          className="text-sm text-[var(--muted)] hover:text-[var(--ink)]"
        >
          ← 返回首页
        </Link>
      </div>

      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <header className="mb-8">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
            场景目录
          </p>
          <h1 className="mt-2 font-display text-3xl tracking-tight">
            {group.groupTitleZh}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            共 {group.scenes.length} 个场景，按子类浏览
          </p>
        </header>

        <nav className="mb-8 flex flex-wrap gap-2">
          {categories.map((category) => (
            <a
              key={category.categoryId}
              href={`#${category.categoryId}`}
              className="rounded-full border border-[var(--line)] px-3 py-1 text-sm text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
            >
              {category.categoryTitleZh} {category.scenes.length}
            </a>
          ))}
        </nav>

        {categories.map((category) => (
          <section
            key={category.categoryId}
            id={category.categoryId}
            className="mb-8 scroll-mt-6"
          >
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-xl">
                {category.categoryTitleZh}
              </h2>
              <span className="text-sm text-[var(--muted)]">
                {category.scenes.length} 个
              </span>
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              {category.scenes.map((scene) => (
                <li key={scene.id}>
                  <Link
                    href={`/session/${scene.id}`}
                    className="block rounded-2xl border border-[var(--line)] px-4 py-3 transition-colors hover:border-[var(--accent)]"
                  >
                    <div className="font-medium">{scene.titleZh}</div>
                    <div className="mt-1 text-sm text-[var(--muted)]">
                      进入练习 →
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
