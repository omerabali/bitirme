"use client";
// SAHİBİ: Kişi 1 (Ömer) · Plan seçimi (S-05, G2-06). "Ücretsiz devam et" her zaman belirgin. Bu sürümde ödeme alınmaz.
// Dönem korunur: yükseltme hemen, düşürme dönem sonunda (K-14).
import { motion, useReducedMotion } from "motion/react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { EASE } from "@/components/motion";
import { Logo, Notice } from "@/components/ui";
import { PLANS } from "@/data/seed";
import { fmtDate } from "@/lib/labels";
import { choosePlan } from "@/lib/server/profil";
import type { CreditFeature, PlanId, UsageSummary } from "@/lib/types";

type Limits = Record<PlanId, Partial<Record<CreditFeature, number>>>;

function Cell({ v }: { v: string }) {
  if (v === "✓") return <span role="img" aria-label="Var" className="mx-auto block h-3.5 w-3.5 rounded-full bg-murekkep" />;
  if (v === "—") return <span role="img" aria-label="Yok" className="mx-auto block h-3.5 w-3.5 rounded-full border-[1.5px] border-form" />;
  return <span className="font-semibold">{v}</span>;
}

export function PlanSecimi({ usage, limits }: { usage: UsageSummary | null; limits: Limits }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [pending, start] = useTransition();
  const [picking, setPicking] = useState<PlanId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const n = (p: PlanId, f: CreditFeature) => String(limits[p]?.[f] ?? "—");
  const ROWS: [string, string, string][] = [
    ["İlan listesi, kaydetme ve başvuru", "✓", "✓"],
    ["CV formu, sürümler ve PDF saklama", "✓", "✓"],
    ["Başvuru takibi", "✓", "✓"],
    ["Aylık eşleştirme", n("ucretsiz", "eslestirme"), n("pro", "eslestirme")],
    ["Aylık CV analizi (yakında)", n("ucretsiz", "cv-analizi"), n("pro", "cv-analizi")],
    ["Aylık Fix AI önerisi (yakında)", n("ucretsiz", "fix-onerisi"), n("pro", "fix-onerisi")],
    ["Aylık ilana özel CV (yakında)", n("ucretsiz", "ilana-ozel-cv"), n("pro", "ilana-ozel-cv")],
    ["Aylık ön yazı (yakında)", n("ucretsiz", "on-yazi"), n("pro", "on-yazi")],
  ];
  const pick = (id: PlanId) => {
    setError(null);
    setPicking(id);
    start(async () => {
      const r = await choosePlan(id);
      if (!r.ok) {
        setError(r.error === "Bu işlem için yetkin yok." ? r.error : "Plan seçilemedi, tekrar dene.");
        setPicking(null);
        return;
      }
      router.push("/aday");
    });
  };
  const anim = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: EASE, delay: d } });

  return (
    <div className="relative min-h-screen">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(900px_500px_at_50%_-10%,rgba(255,225,90,.3),transparent_60%)]" />
      <header className="mx-auto flex max-w-5xl items-center px-5 py-5">
        <Link href="/" aria-label="ProofCV ana sayfa">
          <Logo />
        </Link>
        <span className="ml-auto text-xs font-semibold text-form-murekkep">Son adım</span>
      </header>
      <main className="mx-auto max-w-5xl px-5 pb-20">
        <motion.div {...anim(0)} className="text-center">
          <h1 className="font-display text-[40px] font-black leading-none tracking-[-0.03em] [font-stretch:76%] sm:text-[56px]">{usage ? "Planını değiştir" : "Planını seç"}</h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-soluk">
            {usage
              ? `Dönemin ${fmtDate(usage.periodEnd)} tarihinde yenilenir. Yükseltme hemen geçerli olur; düşürme dönem sonunda uygulanır, kullandığın haklar korunur.`
              : "Ücretsiz planla panonu, CV’ni, ilanları ve takip listeni hemen kullanmaya başlarsın. Bu sürümde ödeme alınmaz."}
          </p>
          {error && <Notice tone="hata" className="mx-auto mt-5 max-w-md">{error}</Notice>}
        </motion.div>

        <div className="mx-auto mt-10 grid max-w-3xl gap-5 md:grid-cols-2">
          {PLANS.map((p, i) => {
            const pro = p.id === "pro";
            return (
              <motion.div
                key={p.id}
                {...anim(0.1 + i * 0.08)}
                className={`relative flex flex-col rounded-[12px] p-7 ${
                  pro ? "bg-kursun text-white shadow-[0_30px_60px_-36px_rgba(30,29,36,.7)]" : "border-[1.5px] border-murekkep bg-yuzey"
                }`}
              >
                <span className={`absolute right-6 top-6 rounded-[5px] px-2 py-0.5 text-xs font-semibold ${pro ? "bg-white/15" : "border border-isaret-cizgi bg-isaret-acik text-form-murekkep"}`}>
                  {usage?.plan === p.id ? "Şu anki planın" : pro ? "Örnek plan" : "Önerilen başlangıç"}
                </span>
                <p className="font-display text-[28px] font-extrabold tracking-[-0.02em]">{pro ? "Pro" : p.name}</p>
                <p className={`mt-1 ${pro ? "text-white/70" : "text-soluk"}`}>{pro ? "Fiyat yakında belli olacak" : "0 ₺ · süresiz"}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <span aria-hidden className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full ${pro ? "bg-white" : "bg-murekkep"}`} /> {f}
                    </li>
                  ))}
                </ul>
                {usage?.plan === "pro" && usage.nextPlan === "ucretsiz" && !pro && (
                  <p className="mt-6 text-sm font-medium text-soluk">Dönem sonunda Ücretsiz plana geçeceksin.</p>
                )}
                <button
                  onClick={() => pick(p.id)}
                  disabled={pending}
                  aria-busy={picking === p.id}
                  className={`mt-8 inline-flex items-center justify-center gap-2 rounded-md py-3.5 font-semibold transition-[background-color,transform] duration-150 active:scale-[0.98] disabled:opacity-60 ${pro ? "bg-white text-murekkep hover:bg-isaret" : "bg-kursun text-white hover:bg-kursun-koyu"}`}
                >
                  {picking === p.id && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />}
                  {usage?.plan === p.id
                    ? "Bu planla devam et"
                    : pro
                      ? "Pro’yu dene (ödeme yok)"
                      : usage
                        ? "Dönem sonunda Ücretsiz’e geç"
                        : "Ücretsiz devam et"}
                </button>
              </motion.div>
            );
          })}
        </div>

        <motion.div {...anim(0.3)} className="mx-auto mt-12 max-w-3xl overflow-x-auto rounded-[12px] border border-cizgi bg-yuzey">
          <table className="w-full min-w-[340px] text-sm">
            <thead>
              <tr className="border-b border-form-cizgi bg-form-acik/60 text-left text-form-murekkep">
                <th className="px-5 py-3 font-semibold">Karşılaştır</th>
                <th className="w-24 px-3 py-3 text-center font-semibold sm:w-28 sm:px-5">Ücretsiz</th>
                <th className="w-24 px-3 py-3 text-center font-semibold sm:w-28 sm:px-5">Pro</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([l, f, p]) => (
                <tr key={l} className="border-b border-cizgi last:border-0">
                  <td className="px-5 py-3">{l}</td>
                  <td className="px-3 py-3 text-center sm:px-5"><Cell v={f} /></td>
                  <td className="px-3 py-3 text-center sm:px-5"><Cell v={p} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
        <p className="mt-6 text-center text-sm text-soluk">“Yakında” yazan özellikler sonraki sürümlerde açılır. Planını istediğin zaman ayarlardan değiştirebilirsin.</p>
      </main>
    </div>
  );
}
