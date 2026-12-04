"use client";

import { Briefcase, Building2, Layers, ListChecks, Menu, MessageCircle, PenLine, X } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { hoverKart } from "@/components/kit";
import { Stagger, StaggerItem } from "@/components/motion";
import { Badge, ButtonLink, Logo } from "@/components/ui";
import { AUDIENCES, BEFORE_AFTER, FAQ, FEATURES, STEPS } from "@/mocks/genel";
import { PLANS } from "@/data/seed";
import { HeroMatch } from "./HeroMatch";

const NAV = [
  { href: "#nasil", label: "Nasıl çalışır" },
  { href: "#isveren", label: "İşverenler için" },
  { href: "#fiyatlar", label: "Fiyatlar" },
];

const ICONS = {
  message: MessageCircle,
  pen: PenLine,
  list: ListChecks,
  layers: Layers,
  briefcase: Briefcase,
  building: Building2,
} as const;

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={reduce || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Landing() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState<keyof typeof AUDIENCES>("aday");
  const [faq, setFaq] = useState<number | null>(0);
  const audience = AUDIENCES[who];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen">
      <header className={`sticky top-0 z-30 border-b bg-yuzey/95 backdrop-blur ${scrolled ? "border-cizgi shadow-[0_8px_24px_-18px_rgba(19,35,46,.7)]" : "border-transparent"}`}>
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Link href="/" aria-label="ProofCV ana sayfa">
            <Logo />
          </Link>
          <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Sayfa içi">
            {NAV.map((l) => (
              <a key={l.href} href={l.href} className="rounded-md px-3 py-1.5 text-sm font-medium text-soluk hover:bg-kagit hover:text-murekkep">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 md:flex">
            <ButtonLink href="/giris" variant="sade">
              Giriş yap
            </ButtonLink>
            <ButtonLink href="/kayit">Başla</ButtonLink>
          </div>
          <button type="button" className="ml-auto grid h-10 w-10 place-items-center rounded-lg border border-cizgi md:hidden" aria-expanded={open} aria-label={open ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-cizgi md:hidden"
              aria-label="Mobil menü"
            >
              <div className="flex flex-col gap-1 px-4 py-3">
                {NAV.map((l) => (
                  <a key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-kagit" onClick={() => setOpen(false)}>
                    {l.label}
                  </a>
                ))}
                <ButtonLink href="/giris" variant="ikincil" className="mt-1">
                  Giriş yap
                </ButtonLink>
                <ButtonLink href="/kayit">Başla</ButtonLink>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20">
        <section className="grid items-center gap-12 pt-8 lg:grid-cols-[1.05fr_1fr] lg:pt-14">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-soluk">Staj ve ilk iş · her meslek</p>
            <h1 className="mt-3 font-display text-[40px] font-bold leading-[1.02] tracking-tight sm:text-6xl">
              Tek CV,
              <br />
              her ilana <span className="fosfor">göre</span>.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-soluk">
              CV’ni güçlendir, sana uyan ilanları gör, her başvuru için ayrı sürüm hazırla. Ebelikten yazılıma.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="/kayit" className="px-6 py-3 text-base">
                Başla
              </ButtonLink>
              <span className="text-sm text-soluk">Ücretsiz plan ile başlayabilirsin.</span>
            </div>
          </div>
          <HeroMatch />
        </section>

        <section id="nasil" className="scroll-mt-24 pt-24">
          <h2 className="font-display text-3xl font-bold tracking-tight">Nasıl çalışır</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {STEPS.map((s, i) => (
              <Reveal key={s.h}>
                <article className={`h-full rounded-xl border border-cizgi bg-yuzey p-5 ${hoverKart}`}>
                  <p className="font-mono text-[11px] text-petrol">0{i + 1}</p>
                  <h3 className="mt-2 font-display text-xl font-bold">{s.h}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-soluk">{s.p}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="pt-16">
          <h2 className="font-display text-3xl font-bold tracking-tight">Ne işe yarar</h2>
          <Stagger className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = ICONS[f.icon];
              return (
                <StaggerItem key={f.h}>
                  <article className={`h-full rounded-xl border border-cizgi bg-yuzey p-5 ${hoverKart}`}>
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-kagit text-petrol">
                      <Icon size={18} aria-hidden />
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold">{f.h}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-soluk">{f.p}</p>
                  </article>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>

        <section id="isveren" className="scroll-mt-24 pt-16">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kim için">
            {(Object.keys(AUDIENCES) as Array<keyof typeof AUDIENCES>).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={who === key}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${who === key ? "border-petrol bg-petrol text-white" : "border-cizgi bg-yuzey hover:border-petrol"}`}
                onClick={() => setWho(key)}
              >
                {AUDIENCES[key].label}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={who}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
              className="mt-4 grid gap-6 rounded-xl border border-cizgi bg-yuzey p-6 md:grid-cols-[1.2fr_.8fr]"
            >
              <div>
                <h2 className="font-display text-2xl font-bold">{audience.lead}</h2>
                <ul className="mt-4 space-y-2 text-[15px]">
                  {audience.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span className="font-bold text-uyum">✓</span>
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-5">
                  {who === "aday" ? (
                    <ButtonLink href="/kayit">Başla</ButtonLink>
                  ) : (
                    <ButtonLink href="/isveren">İlan yayımla</ButtonLink>
                  )}
                </div>
              </div>
              <div className="rounded-xl border border-cizgi bg-kagit p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-soluk">Önizleme</p>
                <p className="mt-2 font-display text-lg font-bold">{audience.preview}</p>
                <p className="mt-1 text-sm text-soluk">{who === "aday" ? "Tercihler kaydolunca ilanlar buna göre sıralanır." : "Yayımlanan ilan aday listesinde aynı kayıt olarak görünür."}</p>
                <Badge tone="petrol" >örnek</Badge>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>

        <section className="pt-16">
          <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight">CV’ne yazmadığın hiçbir şeyi eklemeyiz.</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-cizgi bg-yuzey p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-soluk">Önceki</p>
              <p className="mt-2 text-[15px]">{BEFORE_AFTER.before}</p>
            </article>
            <article className="rounded-xl border border-petrol bg-yuzey p-5">
              <p className="font-mono text-[11px] uppercase tracking-wider text-petrol">Önerilen</p>
              <p className="mt-2 text-[15px]">{BEFORE_AFTER.after}</p>
            </article>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-soluk">{BEFORE_AFTER.why}</p>
        </section>

        <section id="fiyatlar" className="scroll-mt-24 pt-16">
          <h2 className="font-display text-3xl font-bold tracking-tight">Fiyatlar</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {PLANS.map((p) => (
              <article key={p.id} className={`rounded-xl border bg-yuzey p-5 ${p.id === "ucretsiz" ? "border-2 border-petrol" : "border-cizgi"}`}>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-xl font-bold">{p.name}</h3>
                  {p.id === "ucretsiz" && <Badge tone="petrol">Başlangıç</Badge>}
                </div>
                <p className="mt-1 text-sm text-soluk">{p.priceLabel}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f}>· {f}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="mt-4">
            <ButtonLink href="/kayit">Ücretsiz devam et</ButtonLink>
          </div>
        </section>

        <section id="sss" className="pt-16">
          <h2 className="font-display text-3xl font-bold tracking-tight">Sık sorulanlar</h2>
          <div className="mt-4 divide-y divide-cizgi rounded-xl border border-cizgi bg-yuzey">
            {FAQ.map((item, i) => {
              const on = faq === i;
              return (
                <div key={item.q}>
                  <button type="button" className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold hover:bg-kagit" aria-expanded={on} onClick={() => setFaq(on ? null : i)}>
                    {item.q}
                    <span aria-hidden className="text-soluk">{on ? "–" : "+"}</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden px-5 pb-4 text-sm leading-relaxed text-soluk"
                      >
                        {item.a}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-cizgi bg-yuzey">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-6 text-sm text-soluk">
          <Logo />
          <p>Kişi ve kurum adları örnektir.</p>
          <a href="#nasil" className="hover:text-murekkep md:ml-auto">Nasıl çalışır</a>
          <a href="#fiyatlar" className="hover:text-murekkep">Fiyatlar</a>
          <Link href="/giris" className="hover:text-murekkep">Giriş yap</Link>
        </div>
      </footer>
    </div>
  );
}
