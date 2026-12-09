"use client";
// Açılış sayfası. Düzen JobStep.io’nun açılış sayfasını referans alır (yüzen menü, tek düğmeli hero,
// kendi kendine oynayan ürün penceresi, 4 kartlı adımlar, bento özellikler); renk, font ve metinler ProofCV’nin.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronDown, Lock, Menu, Pause, Play, ShieldCheck, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Avatar } from "@/components/kit";
import { EASE, ScoreRing } from "@/components/motion";
import { browserDb } from "@/lib/supabase/client";
import { Logo } from "@/components/ui";
import { FAQ } from "@/mocks/genel";
import { BrowserFrame, MiniAnaliz, MiniIlan, MiniIsveren, MiniSoru, MiniTakip, Pop, useSahne, Yaziyor } from "./UrunEkranlari";

const NAV = [
  ["#adimlar", "Nasıl çalışır"],
  ["#ozellikler", "Özellikler"],
  ["#isveren", "İşverenler için"],
  ["#sss", "SSS"],
] as const;

/** Vurgulu kelime: kelimenin arkasında yarı saydam fosfor blok */
function Vurgu({ children }: { children: ReactNode }) {
  return <span className="rounded-md bg-fosfor/55 px-1.5 [box-decoration-break:clone]">{children}</span>;
}

function InView({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({ title, sub }: { title: ReactNode; sub?: string }) {
  return (
    <InView className="mb-10">
      <h2 className="font-display text-[32px] font-bold leading-tight tracking-tight sm:text-[36px]">{title}</h2>
      {sub && <p className="mt-2 text-[15px] text-soluk">{sub}</p>}
    </InView>
  );
}

const W = "mx-auto w-full max-w-5xl px-5";

/** Giriş yapmış kullanıcı için "Panoma git" (sayfa statik kalır; oturum tarayıcıda okunur) */
function useDashboardHref() {
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    browserDb()
      .auth.getSession()
      .then(({ data }) => {
        const role = (data.session?.user.user_metadata as { role?: string } | undefined)?.role;
        if (alive && data.session) setHref(role === "isveren" ? "/isveren" : "/aday");
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return href;
}

function Header() {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const dashboard = useDashboardHref();
  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="mx-auto flex h-14 max-w-6xl items-center rounded-2xl border border-cizgi/80 bg-yuzey/90 px-4 shadow-[0_8px_30px_-18px_rgba(19,35,46,.35)] backdrop-blur-md">
        <Link href="/" aria-label="ProofCV ana sayfa">
          <Logo />
        </Link>
        <nav className="mx-auto hidden items-center gap-1 md:flex">
          {NAV.map(([h, l]) => (
            <a key={h} href={h} className="rounded-lg px-3 py-1.5 text-sm text-soluk transition-colors hover:bg-kagit hover:text-murekkep">
              {l}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {dashboard ? (
            <Link href={dashboard} className="rounded-full bg-petrol px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-petrol-koyu">
              Panoma git
            </Link>
          ) : (
            <>
              <Link href="/giris" className="rounded-full border border-cizgi px-4 py-1.5 text-sm font-medium transition hover:border-murekkep">
                Giriş yap
              </Link>
              <Link href="/kayit" className="rounded-full bg-petrol px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-petrol-koyu">
                Ücretsiz başla
              </Link>
            </>
          )}
        </div>
        <button className="ml-auto rounded-lg p-2 md:hidden" aria-label={open ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setOpen(!open)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduce ? 0 : 0.2, ease: EASE }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-cizgi bg-yuzey p-3 shadow-lg md:hidden"
          >
            {NAV.map(([h, l]) => (
              <a key={h} href={h} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-kagit">
                {l}
              </a>
            ))}
            {dashboard ? (
              <Link href={dashboard} className="mt-2 block rounded-full bg-petrol py-2.5 text-center text-sm font-semibold text-white">Panoma git</Link>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/giris" className="rounded-full border border-cizgi py-2.5 text-center text-sm font-medium">Giriş yap</Link>
                <Link href="/kayit" className="rounded-full bg-petrol py-2.5 text-center text-sm font-semibold text-white">Ücretsiz başla</Link>
              </div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------- Hero ve kendi kendine oynayan ürün penceresi ---------- */

const SAHNELER = [
  { n: "Adım 1", h: "CV’ni güçlendir", ui: <MiniAnaliz /> },
  { n: "Adım 2", h: "Eksikleri birlikte tamamla", ui: <MiniSoru /> },
  { n: "Adım 3", h: "Sana uyan ilanları gör", ui: <MiniIlan /> },
  { n: "Adım 4", h: "Başvur ve takip et", ui: <MiniTakip /> },
];

function UrunPenceresi() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  useEffect(() => {
    if (!play || reduce) return;
    const t = setInterval(() => setI((x) => (x + 1) % SAHNELER.length), 4200);
    return () => clearInterval(t);
  }, [play, reduce]);
  const s = SAHNELER[i];
  return (
    <BrowserFrame url="proofcv.app">
      <div className="relative bg-gradient-to-b from-yuzey to-kagit/60 px-4 pb-14 pt-8 sm:px-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="text-center"
          >
            <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-petrol">{s.n}</p>
            <p className="mt-1 font-display text-2xl font-bold sm:text-[32px]">{s.h}</p>
            <div className="mx-auto mt-6 max-w-lg overflow-hidden rounded-2xl border border-cizgi bg-yuzey text-left shadow-[0_24px_50px_-30px_rgba(19,35,46,.45)]">
              {s.ui}
            </div>
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2">
          <button onClick={() => setPlay(!play)} className="absolute left-4 grid h-8 w-8 place-items-center rounded-full bg-murekkep text-white transition hover:bg-petrol" aria-label={play ? "Durdur" : "Oynat"}>
            {play ? <Pause size={13} /> : <Play size={13} />}
          </button>
          {SAHNELER.map((x, k) => (
            <button
              key={x.n}
              onClick={() => setI(k)}
              aria-label={`${x.n}: ${x.h}`}
              aria-current={k === i ? "step" : undefined}
              className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${k === i ? "w-10 bg-petrol/25" : "w-2 bg-cizgi hover:bg-soluk"}`}
            >
              {k === i && <span key={`${i}-${play}`} className="sure absolute inset-0 rounded-full bg-petrol" style={{ animationDuration: play && !reduce ? "4200ms" : "0ms" }} />}
            </button>
          ))}
        </div>
      </div>
    </BrowserFrame>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const fade = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: EASE, delay: d } });
  return (
    <section className="relative">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 h-[720px] bg-[radial-gradient(1000px_520px_at_80%_0%,rgba(255,225,90,.32),transparent_65%)]" />
      <div className={`${W} pt-14 text-center sm:pt-20`}>
        <motion.p {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-cizgi bg-yuzey px-3.5 py-1.5 text-[13px] text-soluk">
          <span className="font-semibold text-murekkep">Her meslek için</span>
          <span className="h-1 w-1 rounded-full bg-soluk/50" />
          Staj ve ilk iş arayanlara
          <span className="h-1 w-1 rounded-full bg-soluk/50" />
          Türkçe
        </motion.p>
        <motion.h1 {...fade(0.08)} className="mx-auto mt-6 max-w-4xl font-display text-[40px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[60px]">
          Başvuruyorsun, bekliyorsun.
          <br />
          <span className="vurgu-ciz rounded-md px-1.5 [box-decoration-break:clone]">Cevap gelmiyor.</span>
        </motion.h1>
        <motion.p {...fade(0.16)} className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-soluk">
          ProofCV CV’ni güçlendirir, sana uyan ilanları bulur ve başvuru belgelerini her ilana göre uyarlar. Yazmadığın hiçbir şeyi eklemez.
        </motion.p>
        <motion.div {...fade(0.24)} className="mt-8">
          <Link
            href="/kayit"
            className="parilti group inline-flex h-14 items-center gap-2 rounded-lg bg-petrol px-8 text-lg font-semibold text-white shadow-[0_12px_30px_-12px_rgba(31,78,95,.8)] transition hover:-translate-y-0.5 hover:bg-petrol-koyu"
          >
            Ücretsiz başla <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </motion.div>
      </div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
        className={`${W} mt-14`}
      >
        <UrunPenceresi />
      </motion.div>
    </section>
  );
}

/* ---------- Meslek şeridi: her meslekten aday ---------- */

const MESLEK_SERIT = [
  ["Hukuk stajyeri", "İnşaat mühendisi", "Aşçı yardımcısı", "Ebe", "Mimar", "Muhabir", "Veteriner hekim", "Muhasebe", "Ön büro", "Frontend geliştirici", "Fizyoterapist", "Ziraat mühendisi"],
  ["Psikolog", "Dış ticaret", "Makine mühendisi", "Okul öncesi öğretmeni", "Eczacı", "Dijital pazarlama", "Otomotiv teknisyeni", "Sosyal hizmet uzmanı", "Gıda mühendisi", "Mağaza yöneticisi", "İç mimar", "Veri analisti"],
];

function Meslekler() {
  return (
    <section aria-labelledby="meslekler-baslik" className="pt-20">
      <div className={`${W} text-center`}>
        <h2 id="meslekler-baslik" className="font-display text-2xl font-bold tracking-tight sm:text-[28px]">
          Tek bir meslek için değil. <Vurgu>Senin mesleğin için.</Vurgu>
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[15px] text-soluk">Hukuktan mühendisliğe, mutfaktan kliniğe: şartlar ilandan, kanıt CV’nden gelir. Mesleğin listede yoksa kendin yazarsın.</p>
      </div>
      <div className="kayan-kap mt-8 space-y-3 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]" aria-hidden>
        {MESLEK_SERIT.map((satir, k) => (
          <div key={k} className={`kayan-x flex w-max gap-3 ${k === 1 ? "ters" : ""}`}>
            {[...satir, ...satir].map((m, i) => (
              <span key={i} className="whitespace-nowrap rounded-full border border-cizgi bg-yuzey px-4 py-2 text-sm font-medium text-murekkep shadow-[0_1px_2px_rgba(19,35,46,.05)]">
                {m}
              </span>
            ))}
          </div>
        ))}
      </div>
      <p className="sr-only">Örnek meslekler: {MESLEK_SERIT.flat().join(", ")}.</p>
    </section>
  );
}

/* ---------- 4 adım: yan yana kartlar ---------- */

function AdimGorsel({ k }: { k: number }) {
  const { ref, adim } = useSahne(k === 1 ? [500, 1200, 1700] : k === 2 ? [400, 800, 1200, 1600] : [1300]);
  if (k === 0)
    return (
      <div ref={ref} className="relative">
        <ScoreRing value={87} size={110} label="güçlü" />
        <Pop delay={1.1} className="absolute -right-3 -top-1">
          <span className="rounded-full border border-uyum-cizgi bg-uyum-acik px-2 py-0.5 text-[11px] font-bold text-uyum">↑ +23</span>
        </Pop>
      </div>
    );
  if (k === 1)
    return (
      <div ref={ref} className="flex h-[118px] w-[85%] flex-col justify-start gap-1.5 text-[11px]">
        <div className="rounded-xl rounded-tl-sm bg-yuzey px-3 py-2 shadow-sm">Stajında hangi kayıtları tuttun?</div>
        {adim === 1 && <div className="ml-auto rounded-xl rounded-tr-sm bg-petrol px-3 py-2.5 text-white"><Yaziyor /></div>}
        {adim >= 2 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="ml-auto w-[85%] rounded-xl rounded-tr-sm bg-petrol px-3 py-2 text-white">
            Fatura kayıtlarını girdim…
          </motion.div>
        )}
        {adim >= 3 && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }} className="rounded-lg border border-uyum/40 bg-uyum-acik px-3 py-1.5 font-semibold text-uyum">
            ✓ Madde güncellendi
          </motion.div>
        )}
      </div>
    );
  if (k === 2)
    return (
      <div ref={ref} className="w-[85%] rounded-xl bg-yuzey p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Avatar name="Ostim Mali Müşavirlik (örnek)" size={28} />
          <p className="text-[12px] font-semibold leading-tight">Muhasebe Stajyeri</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {["Ankara", "Staj", "Excel"].map((t, i) => (
            <span key={t} className={`rounded-md border px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors duration-500 ${adim > i ? "border-fosfor-cizgi bg-fosfor text-murekkep" : "border-cizgi bg-kagit text-soluk"}`}>
              {t}
            </span>
          ))}
        </div>
        {adim >= 4 && (
          <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 16 }} className="mt-2 inline-block rounded-md bg-uyum-acik px-2 py-0.5 text-[11px] font-bold text-uyum">
            ✓ 2/3 şart CV’nde
          </motion.span>
        )}
      </div>
    );
  return (
    <div ref={ref} className="w-[85%] rounded-xl bg-yuzey p-3 text-[11px] shadow-sm">
      <p className="font-semibold">Junior Grafik Tasarımcı</p>
      <p className="text-soluk">Portfolyo CV · sürüm 2</p>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={adim >= 1 ? "m" : "b"}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
          className={`mt-2 inline-block rounded-md px-2 py-0.5 font-bold ${adim >= 1 ? "bg-uyum-acik text-uyum" : "bg-petrol-acik text-petrol"}`}
        >
          {adim >= 1 ? "Mülakat" : "Başvuruldu"}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

const ADIMLAR = [
  ["CV’ni yükle, puanını gör", "PDF’ini yükle ya da sıfırdan oluştur. Puanın ve önce neyi düzeltmen gerektiği çıkar."],
  ["Eksikleri birlikte tamamla", "Belirsiz bir madde varsa kısa bir soru gelir. Cevabınla madde yeniden yazılır, sen onaylarsın."],
  ["Sana uyan ilanları gör", "Şehrine, çalışma türüne ve mesleğine göre. Her ilanda neden uyduğu yazar."],
  ["İlana özel CV ile başvur", "Her ilan için ayrı sürüm hazırla; hangi sürümle nereye başvurduğun kayıtlı kalır."],
];

function Adimlar() {
  return (
    <section id="adimlar" className="scroll-mt-24 py-24">
      <div className={W}>
        <SectionHead title={<>Dört adımda <Vurgu>başvuruya hazır</Vurgu></>} sub="Bu kadar basit: 1 – 2 – 3 – 4" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADIMLAR.map(([h, p], k) => (
            <InView key={h} delay={0.08 * k}>
              <div className="group h-full rounded-2xl border border-cizgi bg-yuzey p-3 transition duration-200 hover:-translate-y-1 hover:shadow-[0_20px_40px_-28px_rgba(19,35,46,.5)]">
                <div className="grid h-40 place-items-center rounded-xl bg-kagit">
                  <AdimGorsel k={k} />
                </div>
                <div className="px-2 pb-3 pt-4">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-petrol text-[13px] font-bold text-white">{k + 1}</span>
                  <h3 className="mt-3 font-semibold leading-snug">{h}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-soluk">{p}</p>
                </div>
              </div>
            </InView>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Bento özellikler ---------- */

function Etiket({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-full border border-petrol/30 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-petrol">{children}</span>;
}

function Bento({ etiket, h, p, gorsel, genis = false, delay = 0 }: { etiket: string; h: string; p: string; gorsel: ReactNode; genis?: boolean; delay?: number }) {
  return (
    <InView delay={delay} className={genis ? "md:col-span-2" : ""}>
      <div className={`h-full rounded-2xl border border-cizgi bg-yuzey p-6 transition duration-200 hover:shadow-[0_20px_40px_-28px_rgba(19,35,46,.45)] ${genis ? "grid items-center gap-6 md:grid-cols-2" : "flex flex-col"}`}>
        <div className={genis ? "" : "order-2 mt-5"}>
          <Etiket>{etiket}</Etiket>
          <h3 className="mt-3 font-display text-2xl font-bold leading-tight">{h}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-soluk">{p}</p>
        </div>
        <div className={genis ? "" : "order-1"}>{gorsel}</div>
      </div>
    </InView>
  );
}

function AsistanAkisi() {
  const { ref, adim } = useSahne([400, 1100, 1800]);
  const satirlar = ["Özet bölümü inceleniyor", "1 madde için soru soruldu", "✓ Önerilen madde kabul edildi"];
  return (
    <div ref={ref} className="min-h-[148px] space-y-2 rounded-xl border border-cizgi bg-kagit/50 p-4 text-[12.5px]">
      {satirlar.slice(0, adim).map((t, k) => (
        <motion.div
          key={t}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className={`flex items-center gap-2 rounded-lg px-3 py-2 ${k === 2 ? "bg-uyum-acik font-semibold text-uyum" : "bg-yuzey"}`}
        >
          {k < 2 && <span className={`h-2 w-2 rounded-full bg-petrol ${k === adim - 1 && adim < 3 ? "animate-pulse" : ""}`} />} {t}
        </motion.div>
      ))}
    </div>
  );
}

const ONERILER = [
  ["Hukuk Stajyeri", "Kızılay Hukuk Bürosu (örnek)", "2/2"],
  ["İnşaat Mühendisi Stajyer (Saha)", "Marmara Yapı İnşaat (örnek)", "1/2"],
  ["Ön Büro Stajyeri", "Konyaaltı Sahil Oteli (örnek)", "2/2"],
  ["Ebelik Stajı (Doğumhane)", "Çankaya Doğum Merkezi (örnek)", "2/3"],
  ["Mimarlık Stajyeri", "Alsancak Mimarlık Atölyesi (örnek)", "2/2"],
  ["Gıda Mühendisi Stajyer", "Lüleburgaz Gıda (örnek)", "1/2"],
  ["Dijital Pazarlama Stajyeri", "Moda Dijital Pazarlama (örnek)", "2/2"],
] as const;

/** Sürekli yukarı kayan öneri listesi; üstüne gelince durur, "hareketi azalt"ta sabit */
function KayanIlanlar() {
  const satir = ([t, c, s]: (typeof ONERILER)[number], k: string) => (
    <div key={k} className="flex items-center gap-3 rounded-xl border border-cizgi bg-yuzey p-3">
      <Avatar name={c} size={34} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold">{t}</p>
        <p className="truncate text-[12px] text-soluk">{c}</p>
      </div>
      <span className="rounded-md bg-uyum-acik px-2 py-0.5 text-[11px] font-bold text-uyum">✓ {s}</span>
    </div>
  );
  return (
    <div className="kayan-kap relative h-[212px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)]">
      <div className="kayan">
        <div className="space-y-2 pb-2">{ONERILER.map((o) => satir(o, o[0]))}</div>
        <div aria-hidden className="space-y-2 pb-2">{ONERILER.map((o) => satir(o, o[0] + "-2"))}</div>
      </div>
    </div>
  );
}

function Uyarlama() {
  const { ref, adim } = useSahne([1500]);
  return (
    <div ref={ref} className="relative overflow-hidden rounded-xl border border-cizgi bg-kagit/50 p-4 text-[12.5px]">
      {adim === 0 && <span aria-hidden className="tarama" />}
      <p className={`transition-colors duration-500 ${adim >= 1 ? "text-soluk line-through" : ""}`}>Depo işlerinde çalıştım</p>
      <p className="mt-2 min-h-[1.5em]">
        {adim >= 1 && <span className="fosfor-anim">Depo stok sayımlarını ve sevkiyat kayıtlarını düzenli tuttum</span>}
      </p>
    </div>
  );
}

function Ozellikler() {
  return (
    <section id="ozellikler" className="scroll-mt-24 pb-24">
      <div className={W}>
        <SectionHead title={<>Başvurun için gereken <Vurgu>her şey</Vurgu></>} sub="CV’den ilana, ilandan başvuru takibine kadar tek yerde." />
        <div className="grid gap-4 md:grid-cols-2">
          <Bento
            etiket="Puan"
            h="CV puanı"
            p="CV’nin genel puanını ve bölüm puanlarını gör. ATS okunabilirliği ve ilana uygunluk ayrı gösterilir."
            gorsel={
              <div className="rounded-xl border border-cizgi bg-kagit/50 p-4">
                <div className="flex items-center gap-4">
                  <ScoreRing value={64} size={72} />
                  <div>
                    <p className="font-semibold">Geliştirilebilir</p>
                    <p className="text-[12px] text-soluk">2 önemli bulgu</p>
                  </div>
                </div>
                {[["Özet", 48], ["Deneyim", 70], ["Eğitim", 85]].map(([l, v]) => (
                  <div key={l} className="mt-3 text-[12px]">
                    <div className="mb-1 flex justify-between"><span>{l}</span><span className="text-soluk">{v}%</span></div>
                    <div className="h-1.5 rounded-full bg-cizgi"><div className="h-full rounded-full bg-petrol" style={{ width: `${v}%` }} /></div>
                  </div>
                ))}
              </div>
            }
          />
          <Bento
            etiket="Yapay zekâ"
            h="Kişisel CV asistanın"
            p="Belirsiz maddeleri sana sorarak netleştirir, sadece senin verdiğin bilgiyle yeniden yazar. Her değişikliği sen onaylarsın."
            delay={0.06}
            gorsel={<AsistanAkisi />}
          />
          <Bento
            genis
            etiket="İlan önerileri"
            h="Sana uyan ilanlar, gerekçesiyle"
            p="İlanlar şehrine, çalışma türüne ve mesleğine göre süzülür. Her ilanda hangi şartı karşıladığın ve hangisinde bilgin eksik olduğu yazar."
            delay={0.1}
            gorsel={<KayanIlanlar />}
          />
          <Bento
            genis
            etiket="Takip"
            h="Bütün başvuruların tek yerde"
            p="Kaydettiğin ilanlar, hazırladığın belgeler ve başvuru durumların tek panoda. Hangi CV sürümüyle başvurduğun hep kayıtlı."
            delay={0.12}
            gorsel={<div className="overflow-hidden rounded-xl border border-cizgi"><MiniTakip /></div>}
          />
          <Bento
            etiket="Uyarlama"
            h="CV’ni ilana göre uyarla"
            p="İlanla ilgili deneyimlerin öne çıkar; değişiklikler yalnızca ilgili bölümlere uygulanır ve ana CV’n değişmez."
            delay={0.14}
            gorsel={<Uyarlama />}
          />
          <Bento
            etiket="Ön yazı"
            h="Ön yazını hazırla"
            p="Ön yazı, ilana özel CV’nden ve ilan metninden üretilir; istediğin gibi düzenleyebilirsin."
            delay={0.16}
            gorsel={
              <div className="space-y-2 rounded-xl border border-cizgi bg-kagit/50 p-4">
                <p className="text-[12.5px] font-semibold">Sayın işe alım ekibi,</p>
                {[100, 92, 96, 60].map((w, k) => (
                  <motion.div
                    key={k}
                    className="h-2 rounded-full bg-cizgi"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${w}%` }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.7, ease: EASE, delay: 0.3 + k * 0.35 }}
                  />
                ))}
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}

function Isveren() {
  return (
    <section id="isveren" className="scroll-mt-24 pb-24">
      <div className={W}>
        <InView>
          <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-murekkep p-6 text-white sm:p-10 lg:grid-cols-2">
            <div className="min-w-0">
              <Etiket>
                <span className="text-fosfor">İşverenler için</span>
              </Etiket>
              <h2 className="mt-4 font-display text-[32px] font-bold leading-tight">İlanını ücretsiz yayımla, doğru adayı hızlı gör.</h2>
              <ul className="mt-5 space-y-2.5 text-white/80">
                {["İlan açmak ve başvuru almak ücretsiz", "Her başvuruda şartların karşılanma durumu", "Adayın bu ilana gönderdiği CV sürümü"].map((t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <Check size={16} className="text-fosfor" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
              <Link href="/kayit?rol=isveren" className="group mt-7 inline-flex h-12 items-center gap-2 rounded-lg bg-fosfor px-6 font-semibold text-murekkep transition hover:bg-white">
                İlan yayımla <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
            <div className="min-w-0 text-murekkep">
              <BrowserFrame url="proofcv.app/isveren">
                <MiniIsveren />
              </BrowserFrame>
            </div>
          </div>
        </InView>
      </div>
    </section>
  );
}

function Guven() {
  const items = [
    [ShieldCheck, "Kişisel veriye özen", "Platform KVKK gözetilerek tasarlanıyor. CV’n yalnızca senin seçtiğin işverene, yalnızca gönderdiğin sürümüyle gider."],
    [Trash2, "Kontrol sende", "Verilerini istediğin zaman indirebilir ya da silebilirsin. Başvuruları sen gönderirsin; senin adına başvuru yapılmaz."],
    [Lock, "Uydurma yok", "Yapay zekâ beyan etmediğin görev, tarih, kurum ya da sertifika eklemez. Bilgi eksikse sorar."],
  ] as const;
  return (
    <section className="pb-24">
      <div className={W}>
        <SectionHead title={<>Verilerin <Vurgu>senin kontrolünde</Vurgu></>} />
        <div className="grid gap-4 md:grid-cols-3">
          {items.map(([I, h, p], k) => (
            <InView key={h} delay={0.06 * k}>
              <div className="h-full rounded-2xl border border-cizgi bg-yuzey p-6">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-kagit text-petrol">
                  <I size={19} aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold">{h}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-soluk">{p}</p>
              </div>
            </InView>
          ))}
        </div>
      </div>
    </section>
  );
}

function Sss() {
  const [open, setOpen] = useState(0);
  const reduce = useReducedMotion();
  return (
    <section id="sss" className="scroll-mt-24 pb-24">
      <div className={W}>
        <SectionHead title="Sık sorulan sorular" />
        <div className="divide-y divide-cizgi border-y border-cizgi">
          {FAQ.map((f, i) => (
            <div key={f.q}>
              <button className="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold transition-colors hover:text-petrol" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}
                <ChevronDown size={18} className={`shrink-0 text-soluk transition-transform duration-300 motion-reduce:transition-none ${open === i ? "rotate-180" : ""}`} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25, ease: EASE }} className="overflow-hidden">
                    <p className="max-w-3xl pb-5 leading-relaxed text-soluk">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SonCta() {
  return (
    <section className="pb-24">
      <InView className={`${W} text-center`}>
        <h2 className="font-display text-[32px] font-bold leading-tight tracking-tight sm:text-[44px]">
          Kaç başvurun daha <Vurgu>cevapsız</Vurgu> kalsın?
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-soluk">Birkaç soruya cevap ver, CV’ni yükle, sana uyan ilanları gör.</p>
        <Link href="/kayit" className="group mt-7 inline-flex h-14 items-center gap-2 rounded-lg bg-petrol px-8 text-lg font-semibold text-white shadow-[0_12px_30px_-12px_rgba(31,78,95,.8)] transition hover:-translate-y-0.5 hover:bg-petrol-koyu">
          Ücretsiz başla <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </InView>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-cizgi bg-yuzey">
      <div className={`${W} flex flex-wrap items-center gap-x-6 gap-y-3 py-8 text-sm text-soluk`}>
        <Logo />
        <span>Kırklareli Üniversitesi · Yazılım Mühendisliği bitirme projesi</span>
        <nav className="flex gap-4 md:ml-auto">
          {NAV.map(([h, l]) => (
            <a key={h} href={h} className="hover:text-murekkep">{l}</a>
          ))}
        </nav>
        <p className="w-full text-[12px]">Ekranlardaki kişi, kurum ve ilanlar örnek veridir.</p>
      </div>
    </footer>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <Header />
      <main>
        <Hero />
        <Meslekler />
        <Adimlar />
        <Ozellikler />
        <Isveren />
        <Guven />
        <Sss />
        <SonCta />
      </main>
      <Footer />
    </div>
  );
}
