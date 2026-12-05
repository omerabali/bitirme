"use client";
// SAHİBİ: Kişi 1 (Ömer) · Plan seçimi. "Ücretsiz devam et" her zaman belirgin. Bu sürümde ödeme alınmaz.
import { motion, useReducedMotion } from "motion/react";
import { Check, Minus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { EASE } from "@/components/motion";
import { Logo } from "@/components/ui";
import { PLANS } from "@/data/seed";
import { choosePlan } from "@/lib/actions";
import { update } from "@/lib/store";
import type { PlanId } from "@/lib/types";

const ROWS: [string, string, string][] = [
  ["CV analizi ve puan", "✓", "✓"],
  ["İlan listesi ve kaydetme", "✓", "✓"],
  ["Başvuru takibi", "✓", "✓"],
  ["Aylık eşleştirme", "3", "15"],
  ["İlana özel CV ve ön yazı", "—", "✓"],
  ["Ask AI ve Fix AI", "—", "✓"],
];

function Cell({ v }: { v: string }) {
  if (v === "✓") return <Check size={18} className="mx-auto text-uyum" aria-label="Var" />;
  if (v === "—") return <Minus size={18} className="mx-auto text-cizgi" aria-label="Yok" />;
  return <span className="font-semibold">{v}</span>;
}

export default function Plan() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const pick = (id: PlanId) => {
    update((s) => choosePlan(s, id));
    router.push("/aday");
  };
  const anim = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: EASE, delay: d } });

  return (
    <div className="relative min-h-screen">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(900px_500px_at_50%_-10%,rgba(255,225,90,.3),transparent_60%)]" />
      <header className="mx-auto flex max-w-5xl items-center px-5 py-5">
        <Link href="/" aria-label="ProofCV ana sayfa">
          <Logo />
        </Link>
        <span className="ml-auto font-mono text-[11px] uppercase tracking-wider text-soluk">Son adım</span>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-20">
        <motion.div {...anim(0)} className="text-center">
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Planını seç</h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-soluk">Ücretsiz planla panonu, CV’ni, ilanları ve takip listeni hemen kullanmaya başlarsın. Bu sürümde ödeme alınmaz.</p>
        </motion.div>

        <div className="mx-auto mt-10 grid max-w-3xl gap-5 md:grid-cols-2">
          {PLANS.map((p, i) => {
            const pro = p.id === "pro";
            return (
              <motion.div
                key={p.id}
                {...anim(0.1 + i * 0.08)}
                className={`relative flex flex-col rounded-3xl p-7 transition duration-200 hover:-translate-y-1 ${
                  pro ? "bg-petrol text-white shadow-[0_30px_60px_-30px_rgba(31,78,95,.8)]" : "border-2 border-petrol bg-yuzey"
                }`}
              >
                <span className={`absolute right-6 top-6 rounded-full px-3 py-1 text-[12px] font-bold ${pro ? "bg-white/15" : "bg-fosfor text-murekkep"}`}>
                  {pro ? "Örnek plan" : "Önerilen başlangıç"}
                </span>
                <p className="font-display text-2xl font-bold">{pro ? "Pro" : p.name}</p>
                <p className={`mt-1 ${pro ? "text-white/70" : "text-soluk"}`}>{pro ? "Fiyat yakında belli olacak" : "0 ₺ · süresiz"}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <Check size={16} className={pro ? "text-fosfor" : "text-uyum"} aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => pick(p.id)}
                  className={`mt-8 rounded-full py-3.5 font-semibold transition ${pro ? "bg-white text-petrol hover:bg-fosfor hover:text-murekkep" : "bg-petrol text-white hover:bg-petrol-koyu"}`}
                >
                  {pro ? "Pro’yu dene (ödeme yok)" : "Ücretsiz devam et"}
                </button>
              </motion.div>
            );
          })}
        </div>

        <motion.div {...anim(0.3)} className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border border-cizgi bg-yuzey">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cizgi bg-kagit/60 text-left">
                <th className="px-5 py-3 font-semibold">Karşılaştır</th>
                <th className="w-28 px-5 py-3 text-center font-semibold">Ücretsiz</th>
                <th className="w-28 px-5 py-3 text-center font-semibold">Pro</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([l, f, p]) => (
                <tr key={l} className="border-b border-cizgi last:border-0">
                  <td className="px-5 py-3">{l}</td>
                  <td className="px-5 py-3 text-center"><Cell v={f} /></td>
                  <td className="px-5 py-3 text-center"><Cell v={p} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
        <p className="mt-6 text-center text-sm text-soluk">Planını istediğin zaman ayarlardan değiştirebilirsin.</p>
      </main>
    </div>
  );
}
