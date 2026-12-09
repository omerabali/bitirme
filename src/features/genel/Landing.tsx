"use client";
// Açılış sayfası. Görsel dil "Optik form" (DESIGN.md): ilan soru sorar, CV cevaplar.
// Ekranlardaki kişi, kurum ve ilanlar örnek veridir; yalnızca bu sürümde çalışan özellikler anlatılır.
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { EASE, Isaret } from "@/components/motion";
import { Logo } from "@/components/ui";
import { browserDb } from "@/lib/supabase/client";
import { FAQ } from "@/mocks/genel";
import { CevapKagidi, IsverenOrnegi, TakipOrnegi } from "./CevapKagidi";

const NAV = [
  ["#nasil", "Nasıl çalışır"],
  ["#takip", "Başvuru takibi"],
  ["#isveren", "İşverenler için"],
  ["#sss", "SSS"],
] as const;

const W = "mx-auto w-full max-w-6xl px-5 sm:px-8";

const birincil =
  "group inline-flex h-12 items-center gap-2 rounded-md bg-kursun px-6 text-[15px] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-kursun-koyu active:scale-[0.98]";
const ikincil =
  "inline-flex h-12 items-center gap-2 rounded-md border border-kursun-cizgi bg-yuzey px-5 text-[15px] font-semibold transition-colors hover:border-murekkep";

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
  const dashboard = useDashboardHref();
  const cta = dashboard ? (
    <Link href={dashboard} className="rounded-md bg-kursun px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-kursun-koyu">Panoma git</Link>
  ) : (
    <>
      <Link href="/giris" className="rounded-md px-3 py-2 text-sm font-semibold transition-colors hover:bg-kursun-acik">Giriş yap</Link>
      <Link href="/kayit" className="rounded-md bg-kursun px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-kursun-koyu">Ücretsiz hesap aç</Link>
    </>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-cizgi/80 bg-kagit/85 backdrop-blur-md">
      <div className={`${W} flex h-16 items-center gap-6`}>
        <Link href="/" aria-label="ProofCV ana sayfa" className="rounded-md"><Logo /></Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Sayfa bölümleri">
          {NAV.map(([h, l]) => (
            <a key={h} href={h} className="rounded-md px-3 py-2 text-sm text-soluk transition-colors hover:text-murekkep">{l}</a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-1.5 md:flex">{cta}</div>
        <button className="ml-auto grid h-10 w-10 place-items-center rounded-md md:hidden" aria-label={open ? "Menüyü kapat" : "Menüyü aç"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="overflow-hidden border-t border-cizgi bg-kagit md:hidden"
            aria-label="Mobil menü"
          >
            <div className={`${W} grid gap-1 py-3`}>
              {NAV.map(([h, l]) => (
                <a key={h} href={h} onClick={() => setOpen(false)} className="rounded-md px-2 py-2.5 font-medium hover:bg-kursun-acik">{l}</a>
              ))}
              <div className="mt-2 flex flex-wrap gap-2">{cta}</div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-form-cizgi">
      {/* Optik formun zamanlama işaretleri */}
      <span aria-hidden className="zamanlama absolute inset-y-10 left-0 hidden w-[7px] sm:block" />
      <div className={`${W} grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14`}>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <h1 className="font-display text-[52px] font-black leading-[0.95] tracking-[-0.035em] [font-stretch:76%] sm:text-[76px]">
            İlan sorar,
            <br />
            CV’n <span className="text-form">cevaplar.</span>
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-soluk">
            ProofCV bir ilanın zorunlu şartlarını tek tek CV’ndeki satırlarla karşılaştırır. Hangi şartı kanıtladığını, hangisinde bilgin eksik olduğunu başvurmadan önce görürsün.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/kayit" className={birincil}>
              Ücretsiz hesap aç <ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href="/kayit?rol=isveren" className={ikincil}>İlan yayımla</Link>
          </div>
          <p className="mt-5 text-sm text-soluk">Staj ve ilk iş arayanlar için. Her meslekte çalışır.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.12 }}>
          <CevapKagidi />
        </motion.div>
      </div>
    </section>
  );
}

function Baslik({ children, alt }: { children: ReactNode; alt?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">{children}</h2>
      {alt && <p className="mt-4 text-[17px] leading-relaxed text-soluk">{alt}</p>}
    </div>
  );
}

const ADIMLAR = [
  ["CV’ni bir kez yaz", "Eğitim, deneyim, beceri ve sertifikalarını gir ya da PDF’ini yükle. Üç şablondan birini seç; her kayıt yeni bir sürüm olur."],
  ["Kısa soruları cevapla", "Hedeflediğin pozisyon, şehir ve çalışma türü. Eşleştirme yalnızca bu tercihlere uyan yayındaki ilanlara bakar."],
  ["Eşleştir, şartları gör", "İlanlar CV’ne göre sıralanır. Her ilanda hangi şartın CV’nde kanıtı olduğu ve neyin eksik kaldığı yazar."],
  ["Seçtiğin sürümle başvur", "Her ilana hangi CV sürümünü göndereceğini sen seçersin. İşveren yalnızca o sürümü görür."],
];

function Nasil() {
  return (
    <section id="nasil" className="scroll-mt-20 py-24 sm:py-28">
      <div className={W}>
        <Baslik alt="Dört adım. Her adımın sonucunu panonda görürsün.">Kâğıdı bir kez doldur, her ilanda kullan.</Baslik>
        <ol className="mt-14 grid border-t-[1.5px] border-murekkep sm:grid-cols-2 lg:grid-cols-4">
          {ADIMLAR.map(([h, p], i) => (
            <li
              key={h}
              className={`relative pb-2 pr-6 pt-6 ${i > 0 ? "lg:border-l lg:border-cizgi lg:pl-6" : ""} ${i % 2 === 1 ? "sm:border-l sm:border-cizgi sm:pl-6 lg:pl-6" : ""}`}
            >
              <span className="relative grid h-8 w-8 place-items-center">
                <Isaret dolu size={32} />
                <span aria-hidden className="absolute font-display text-sm font-bold text-white">{String.fromCharCode(65 + i)}</span>
              </span>
              <h3 className="mt-5 font-display text-[22px] font-bold leading-tight tracking-[-0.01em]">{h}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-soluk">{p}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Takip() {
  return (
    <section id="takip" className="scroll-mt-20 border-y border-form-cizgi bg-form-acik/50 py-24 sm:py-28">
      <div className={`${W} grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]`}>
        <Baslik alt="Kaydettiğin ilanlar ve başvuruların tek listede. Hangi CV sürümüyle nereye başvurduğun kayıtlı kalır; mülakat ve sonuç işveren güncelledikçe sana yansır.">
          Hangi ilanda, hangi aşamadasın?
        </Baslik>
        <TakipOrnegi />
      </div>
    </section>
  );
}

function Isveren() {
  return (
    <section id="isveren" className="scroll-mt-20 bg-murekkep py-24 text-white sm:py-28">
      <div className={`${W} grid items-center gap-12 lg:grid-cols-2`}>
        <div>
          <h2 className="font-display text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">
            Şartlarını yaz, <span className="text-isaret">kimin karşıladığını</span> gör.
          </h2>
          <ul className="mt-7 grid gap-3 text-[16px] text-white/80">
            {[
              "İlan açmak ve başvuru almak ücretsiz.",
              "Her başvuruda, başvuru anındaki şartlara göre kontrol.",
              "Adayın bu ilana gönderdiği CV sürümü; başkası değil.",
              "Aşamaları sen yönetirsin, aday kendi listesinde görür.",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span aria-hidden className="mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full bg-white" />
                {t}
              </li>
            ))}
          </ul>
          <Link href="/kayit?rol=isveren" className="group mt-9 inline-flex h-12 items-center gap-2 rounded-md bg-white px-6 text-[15px] font-semibold text-murekkep transition-colors hover:bg-isaret">
            İşveren hesabı aç <ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
        <IsverenOrnegi />
      </div>
    </section>
  );
}

const ILKELER = [
  ["Sana sormadan ekleme yok", "CV’ne beyan etmediğin bir görev, tarih, kurum ya da sertifika yazılmaz. Bir şart karşılanmıyorsa öyle görünür."],
  ["Gönderdiğin sürüm gider", "İşveren yalnızca kendi ilanına gönderdiğin CV sürümünü görür. Diğer sürümlerin ve takip listen sende kalır."],
  ["Başvuruyu sen gönderirsin", "Senin adına otomatik başvuru yapılmaz. Kaydını istediğin zaman arşivleyebilir ya da kaldırabilirsin."],
];

function Ilkeler() {
  return (
    <section className="py-24 sm:py-28">
      <div className={W}>
        <Baslik>Üç kural, her ekranda.</Baslik>
        <dl className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-3">
          {ILKELER.map(([h, p]) => (
            <div key={h} className="border-t border-murekkep pt-5">
              <dt className="font-display text-[20px] font-bold leading-tight">{h}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-soluk">{p}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Sss() {
  const [open, setOpen] = useState(0);
  return (
    <section id="sss" className="scroll-mt-20 pb-24 sm:pb-28">
      <div className={`${W} grid gap-10 lg:grid-cols-[0.7fr_1.3fr]`}>
        <Baslik>Sık sorulanlar</Baslik>
        <div className="divide-y divide-cizgi border-y border-cizgi">
          {FAQ.map((f, i) => (
            <div key={f.q}>
              <button className="flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-semibold" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span className="flex items-center gap-3">
                  <Isaret dolu={open === i} size={14} />
                  {f.q}
                </span>
                <ChevronDown size={18} className={`shrink-0 text-soluk transition-transform duration-300 ${open === i ? "rotate-180" : ""}`} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden">
                    <p className="max-w-2xl pb-5 pl-[26px] leading-relaxed text-soluk">{f.a}</p>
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
    <section className="border-t border-form-cizgi bg-yuzey py-24">
      <div className={`${W} flex flex-wrap items-end justify-between gap-8`}>
        <h2 className="max-w-3xl font-display text-[40px] font-black leading-[0.98] tracking-[-0.035em] [font-stretch:76%] sm:text-[64px]">
          Sıradaki ilan ne soruyor?
        </h2>
        <Link href="/kayit" className={birincil}>
          Ücretsiz hesap aç <ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-murekkep text-white/70">
      <div className={`${W} flex flex-wrap items-center gap-x-8 gap-y-4 py-10 text-sm`}>
        <Logo tone="acik" />
        <span>Kırklareli Üniversitesi · Yazılım Mühendisliği bitirme projesi</span>
        <nav className="flex flex-wrap gap-4 md:ml-auto" aria-label="Alt menü">
          {NAV.map(([h, l]) => (
            <a key={h} href={h} className="hover:text-white">{l}</a>
          ))}
        </nav>
        <p className="w-full text-xs text-white/55">Ekranlardaki kişi, kurum ve ilanlar örnek veridir.</p>
      </div>
    </footer>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <Header />
      <main>
        <Hero />
        <Nasil />
        <Takip />
        <Isveren />
        <Ilkeler />
        <Sss />
        <SonCta />
      </main>
      <Footer />
    </div>
  );
}
