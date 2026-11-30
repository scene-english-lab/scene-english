import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VocabBankClient } from "@/components/VocabBankClient";
import { listWordBanks, tryLoadWordBank } from "@/lib/word-banks";

type Props = {
  params: Promise<{ bankId: string }>;
};

export function generateStaticParams() {
  return listWordBanks()
    .filter((b) => tryLoadWordBank(b.id))
    .map((b) => ({ bankId: b.id }));
}

async function BankBody({ params }: Props) {
  const { bankId } = await params;
  const bank = tryLoadWordBank(bankId);
  if (!bank) notFound();
  return <VocabBankClient bank={bank} />;
}

export default function VocabBankPage({ params }: Props) {
  return (
    <main className="flex-1">
      <Suspense
        fallback={
          <div className="p-8 text-[var(--muted)]">
            <Link href="/vocab">← 词库分类</Link>
            <p className="mt-4">加载词库中…</p>
          </div>
        }
      >
        <BankBody params={params} />
      </Suspense>
    </main>
  );
}
