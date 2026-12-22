"use client";
// Açılışın alt bölümleri: özellikler, işverenler, güven, sık sorulanlar ve yolun sonu.
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowRight, Check, Lock, Plus, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { EASE } from "@/components/motion";
import { FAQ } from "@/mocks/genel";
import { BrowserFrame, MiniIsveren, MiniTakip, useSahne } from "../UrunEkranlari";
import styles from "./acilis.module.css";
import { SAHNE_BOYU, VARIS } from "./gorsel";
import ofis from "./gorsel/yer-ofis.webp";
import { saatiIsle, sinir } from "./saat";

const W = "mx-auto w-full max-w-6xl px-5";

export function Belir({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function Baslik({ children, alt, className = "" }: { children: ReactNode; alt?: string; className?: string }) {
  return (
    <Belir className={className}>
      <h2 className="font-display text-[34px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[46px]">{children}</h2>
      {alt && <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-soluk">{alt}</p>}
    </Belir>
  );
}

/* ---------- Özellikler ---------- */

const SATIRLAR = [
  { ana: "Depo işlerinde çalıştım", ilan: "Depo stok sayımını ve sevkiyat kayıtlarını tuttum" },
  { ana: "Excel biliyorum", ilan: "Excel’de haftalık stok tablosu hazırladım" },
];

/** Ana CV ile ilana özel sürüm arasında geçiş; kendiliğinden bir kez geçer, sonra kullanıcı dener */
function Uyarlama() {
  const { ref, adim } = useSahne([1400]);
  const [elle, setElle] = useState<boolean | null>(null);
  const ozel = elle ?? adim >= 1;
  return (
    <div ref={ref} className="rounded-2xl border border-cizgi bg-kagit/60 p-4 sm:p-5">
      <div className="inline-flex rounded-full border border-cizgi bg-yuzey p-1 text-[13px] font-semibold" role="group" aria-label="CV sürümü">
        {[
          [false, "Ana CV"],
          [true, "Bu ilan için"],
        ].map(([v, l]) => (
          <button key={String(l)} type="button" aria-pressed={ozel === v} onClick={() => setElle(v as boolean)} className={`rounded-full px-3.5 py-1.5 transition-colors duration-200 ${ozel === v ? "bg-petrol text-white" : "text-soluk hover:text-murekkep"}`}>
            {l}
          </button>
        ))}
      </div>
      <ul className="mt-4 space-y-2 text-[14.5px]">
        {SATIRLAR.map((s, i) => (
          <li key={s.ana} className="grid overflow-hidden rounded-xl bg-yuzey px-3.5 py-3">
            {/* İki sürüm aynı hücrede durur; geçişte kutunun boyu değişmez */}
            <span aria-hidden={ozel} className={`col-start-1 row-start-1 text-soluk transition duration-300 ${ozel ? "-translate-y-2 opacity-0" : ""}`}>
              {s.ana}
            </span>
            <span aria-hidden={!ozel} className={`col-start-1 row-start-1 transition duration-300 ${ozel ? "" : "translate-y-2 opacity-0"}`} style={{ transitionDelay: `${i * 60}ms` }}>
              <span className={ozel ? "fosfor-anim" : ""}>{s.ilan}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const SURUMLER = [
  ["Ana CV", "sürüm 3", "Bugün"],
  ["Lojistik ilanı için CV", "sürüm 1", "Dün"],
  ["Depo ilanı için CV", "sürüm 2", "4 gün önce"],
] as const;

function Surumler() {
  return (
    <div className="relative h-[196px]">
      {SURUMLER.map(([h, v, t], i) => (
        <motion.div
          key={h}
          initial={{ y: 0, rotate: 0, opacity: i === 0 ? 1 : 0 }}
          whileInView={{ y: i * 56, rotate: [0, -1.2, 0.8][i], opacity: 1 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.15 + i * 0.12 }}
          style={{ zIndex: 3 - i, left: i * 14, right: i * 14 }}
          className="absolute top-0 flex items-center justify-between gap-3 rounded-xl border border-cizgi bg-yuzey px-4 py-3.5 text-[14px] shadow-[0_18px_34px_-26px_rgba(19,35,46,.6)]"
        >
          <span className="min-w-0 truncate font-semibold">{h}</span>
          <span className="shrink-0 text-[12.5px] text-soluk">
            {v} · {t}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

function OnYazi() {
  return (
    <div className="rounded-2xl border border-cizgi bg-kagit/60 p-5">
      <p className="text-[14px] font-semibold">Sayın işe alım ekibi,</p>
      <div className="mt-3 space-y-2.5">
        {[100, 92, 97, 58].map((w, k) => (
          <motion.div
            key={k}
            className={`h-2.5 rounded-full ${k === 1 ? "bg-fosfor" : "bg-cizgi"}`}
            initial={{ width: 0 }}
            whileInView={{ width: `${w}%` }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.25 + k * 0.3 }}
          />
        ))}
      </div>
      <p className="mt-4 text-[13px] text-soluk">Göndermeden önce istediğin yeri değiştir.</p>
    </div>
  );
}

function Kutu({ h, p, children, className = "", yatay = false, delay = 0 }: { h: string; p: string; children: ReactNode; className?: string; yatay?: boolean; delay?: number }) {
  return (
    <Belir delay={delay} className={className}>
      <article className={`grid h-full gap-6 overflow-hidden rounded-[28px] bg-yuzey p-6 shadow-[0_30px_60px_-50px_rgba(19,35,46,.55)] sm:p-8 ${yatay ? "items-center lg:grid-cols-[0.8fr_1.2fr] lg:gap-10" : "content-between"}`}>
        <div>
          <h3 className="font-display text-[25px] font-bold leading-[1.12] tracking-[-0.02em]">{h}</h3>
          <p className="mt-2.5 text-[16px] leading-relaxed text-soluk">{p}</p>
        </div>
        <div className="min-w-0">{children}</div>
      </article>
    </Belir>
  );
}

export function Ozellikler() {
  return (
    <section id="ozellikler" className="relative z-[2] scroll-mt-20 bg-kagit py-24 sm:py-28">
      <div className={W}>
        <Baslik alt="İlanı bulduktan sonra da yanındayız: belgeler, sürümler ve cevaplar aynı yerde.">Başvurunun kalanı da burada.</Baslik>
        <div className="mt-12 grid gap-5 lg:grid-cols-5">
          <Kutu className="lg:col-span-3" h="CV’n ilana göre konuşsun" p="İlanla ilgili satırların öne çıkar. Ana CV’n değişmez, her değişikliği sen onaylarsın.">
            <Uyarlama />
          </Kutu>
          <Kutu className="lg:col-span-2" delay={0.08} h="Ön yazını ekle" p="İlana özel CV’nden ve ilan metninden taslak hazırlanır, son hâlini sen verirsin.">
            <OnYazi />
          </Kutu>
          <Kutu className="lg:col-span-2" h="Hiçbir sürüm kaybolmaz" p="Hangi ilana hangi CV ile başvurduğunu sonradan da görürsün.">
            <Surumler />
          </Kutu>
          <Kutu className="lg:col-span-3" delay={0.08} h="Bütün başvuruların tek panoda" p="Kaydettiğin ilanlar, gönderdiğin başvurular ve mülakat davetleri yan yana durur.">
            <div className="overflow-hidden rounded-2xl border border-cizgi">
              <MiniTakip />
            </div>
          </Kutu>
        </div>
      </div>
    </section>
  );
}

/* ---------- İşverenler ---------- */

export function Isveren() {
  return (
    <section id="isveren" className="relative z-[2] scroll-mt-28 bg-kagit pb-24 pt-16 sm:pb-28">
      <div className={W}>
        <div className="relative rounded-[36px] bg-murekkep px-6 pb-8 pt-10 text-white sm:px-12 sm:pb-12 sm:pt-14">
          <Belir className="absolute -top-20 right-6 w-[150px] sm:-top-28 sm:right-14 sm:w-[230px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ofis.src} width={ofis.width} height={ofis.height} alt="" loading="lazy" className="h-auto w-full drop-shadow-[0_26px_22px_rgba(0,0,0,.35)]" />
          </Belir>
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_1.12fr]">
            <div className="min-w-0 pt-16 sm:pt-6">
              <p className="text-[15px] font-semibold text-fosfor">İşverenler için</p>
              <h2 className="mt-3 max-w-[13em] text-balance font-display text-[32px] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[42px]">İlanını ücretsiz yayımla, uygun adayı hemen gör.</h2>
              <ul className="mt-6 space-y-3 text-[16px] text-white/80">
                {["İlan açmak ve başvuru almak ücretsiz", "Her başvuruda hangi şartın karşılandığı yazar", "Aday hangi CV’yi gönderdiyse onu görürsün"].map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-fosfor" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
              <Link href="/kayit?rol=isveren" className="group mt-8 inline-flex h-[52px] items-center gap-2 rounded-xl bg-fosfor px-6 text-[16px] font-semibold text-murekkep transition hover:-translate-y-0.5 hover:bg-white active:translate-y-0">
                İlan yayımla <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
            <Belir delay={0.1} className="min-w-0 text-murekkep lg:pt-32">
              <BrowserFrame url="proofcv.app/isveren" className="border-white/10">
                <MiniIsveren />
              </BrowserFrame>
            </Belir>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Güven ---------- */

const SOZLER = [
  [Lock, "Uydurma yok", "Yazmadığın görev, tarih, kurum ya da sertifika CV’ne eklenmez. Bilgi eksikse sorulur, cevap yoksa eksik kalır."],
  [Trash2, "Kontrol sende", "Verilerini istediğin zaman indirir ya da silersin. Başvuruyu sen gönderirsin, senin adına başvuru yapılmaz."],
  [ShieldCheck, "Kişisel veriye özen", "Platform KVKK gözetilerek tasarlanıyor. CV’n yalnızca seçtiğin işverene, yalnızca gönderdiğin sürümüyle gider."],
] as const;

export function Guven() {
  return (
    <section className="relative z-[2] bg-kagit pb-24 sm:pb-28">
      <div className={`${W} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
        <Baslik>Verilerin senin kontrolünde.</Baslik>
        <ul className="divide-y divide-cizgi">
          {SOZLER.map(([I, h, p], k) => (
            <li key={h} className={k === 0 ? "pb-7" : "py-7 last:pb-0"}>
              <Belir delay={0.06 * k} className="flex gap-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-petrol-acik text-petrol">
                  <I size={20} aria-hidden />
                </span>
                <div>
                  <h3 className="font-display text-[21px] font-bold leading-tight">{h}</h3>
                  <p className="mt-1.5 max-w-[54ch] text-[16px] leading-relaxed text-soluk">{p}</p>
                </div>
              </Belir>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Sık sorulanlar ---------- */

export function Sss() {
  const [open, setOpen] = useState(0);
  return (
    <section id="sss" className="relative z-[2] scroll-mt-20 bg-kagit pb-16 sm:pb-24">
      <div className={`${W} grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
        <Baslik>Sık sorulan sorular</Baslik>
        <div className="divide-y divide-cizgi border-y border-cizgi">
          {FAQ.map((f, i) => (
            <div key={f.q}>
              <button
                type="button"
                id={`soru-${i}`}
                aria-controls={`cevap-${i}`}
                className="flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-semibold transition-colors hover:text-petrol"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {f.q}
                <Plus size={20} className={`shrink-0 text-soluk transition-transform duration-300 motion-reduce:transition-none ${open === i ? "rotate-45" : ""}`} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div id={`cevap-${i}`} role="region" aria-labelledby={`soru-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden">
                    <p className="max-w-[62ch] pb-6 text-[16px] leading-relaxed text-soluk">{f.a}</p>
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

/* ---------- Yolun sonu ---------- */

/** Sayfa bir gün sürer: son sahneye inerken güneş batar, kapının ve pencerelerin ışığı yanar. Geri çıkınca yeniden gündüz olur. */
function useAksam(bolum: RefObject<HTMLElement | null>, onGece: (gece: boolean) => void) {
  useEffect(() => {
    const b = bolum.current;
    if (!b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let simdi = -1;
    let kare = 0;
    let onceki = 0;
    const hedef = () => {
      const r = b.getBoundingClientRect();
      return sinir(0, ((innerHeight - r.top) / r.height - 0.44) / 0.5, 1);
    };
    const yaz = (v: number) => {
      simdi = v;
      saatiIsle(b, 1 - v);
      onGece(v > 0.73);
    };
    const dongu = (an: number) => {
      const h = hedef();
      const yon = 1 - Math.exp(-(an - onceki) / 130); // kare hızından bağımsız yumuşama
      onceki = an;
      yaz(Math.abs(h - simdi) < 0.004 ? h : simdi + (h - simdi) * yon);
      kare = simdi === h ? 0 : requestAnimationFrame(dongu);
    };
    const uyan = () => {
      if (kare) return;
      onceki = performance.now();
      kare = requestAnimationFrame(dongu);
    };
    yaz(hedef());
    addEventListener("scroll", uyan, { passive: true });
    addEventListener("resize", uyan);
    return () => {
      removeEventListener("scroll", uyan);
      removeEventListener("resize", uyan);
      cancelAnimationFrame(kare);
    };
  }, [bolum, onGece]);
}

export function Varis() {
  const ref = useRef<HTMLElement>(null);
  const [geldi, setGeldi] = useState(false);
  const [gece, setGece] = useState(false);
  const menuAltinda = useInView(ref, { margin: "0px 0px -92% 0px" });
  useAksam(ref, setGece);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setGeldi(true), { threshold: 0.35 });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return (
    <section ref={ref} className={`${styles.varis} relative z-[2] bg-kagit`} data-vakit="gunduz" data-isik={gece ? "gece" : "gunduz"} data-menu={menuAltinda || undefined}>
      <div className={styles.varisGok} aria-hidden>
        <div className={`${styles.gokGece} ${styles.geceKat}`} />
        <div data-safak className={`${styles.gokSafak} ${styles.gokAksam}`} />
      </div>
      <div className={styles.varisMetin}>
        <h2 className="font-display text-[clamp(36px,4.1cqw,76px)] font-bold leading-[1.05] tracking-[-0.032em]">
          Sıradaki durak: <span className={`${styles.isaret} !ml-[0.04em] ${geldi ? styles.isaretli : styles.isaretsiz}`}>işin</span>.
        </h2>
        <p className={`${styles.varisAlt} mt-4 max-w-[30em] text-[clamp(16px,1.2cqw,21px)] leading-relaxed max-[1080px]:mx-auto`}>Birkaç soruya cevap ver, CV’ni yükle, yolunu gör. Başlamak ücretsiz.</p>
        <Link href="/kayit" className={`${styles.anaDugme} parilti group mt-7 inline-flex h-14 items-center gap-2 rounded-xl px-7 text-[17px] font-semibold hover:-translate-y-0.5 active:translate-y-0`}>
          Ücretsiz başla <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>
      <div className={styles.varisSahne} role="img" aria-label="Sarı yol açık bir iş yeri kapısında bitiyor. Mezun kapıda yöneticisiyle tokalaşıyor, iki çalışan el sallıyor.">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...VARIS.gunduz} sizes={SAHNE_BOYU} loading="lazy" alt="" className={styles.gunKat} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...VARIS.gece} sizes={SAHNE_BOYU} loading="lazy" alt="" className={styles.geceKat} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-safak {...VARIS.aksam} sizes={SAHNE_BOYU} loading="lazy" alt="" className={styles.varisAksam} />
      </div>
    </section>
  );
}
