"use client";
// Açılış sayfası. Bölümler acilis/ klasöründe; ortak renk ve yazı tipleri globals.css'te.
// Hikâye: CV'deki işaretli satır yola dönüşür, yol sayfa boyunca ilerler ve bir iş yerinin kapısında biter.
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { EASE } from "@/components/motion";
import { Logo } from "@/components/ui";
import { browserDb } from "@/lib/supabase/client";
import styles from "./acilis/acilis.module.css";
import { Guven, Isveren, Ozellikler, Sss, Varis } from "./acilis/Bolumler";
import { Duraklar } from "./acilis/Duraklar";
import { Eslesme } from "./acilis/Eslesme";
import { Giris } from "./acilis/Giris";

const NAV = [
  ["#adimlar", "Nasıl çalışır"],
  ["#ozellikler", "Özellikler"],
  ["#isveren", "İşverenler için"],
  ["#sss", "SSS"],
] as const;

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

function UstMenu() {
  const [open, setOpen] = useState(false);
  const dashboard = useDashboardHref();
  return (
    <header className="sticky top-0 z-40 h-[76px] px-3 pt-3">
      <div className="mx-auto flex h-14 max-w-6xl items-center rounded-2xl border border-cizgi/70 bg-yuzey/90 pl-5 pr-2.5 shadow-[0_14px_34px_-24px_rgba(19,35,46,.5)] backdrop-blur-md">
        <Link href="/" aria-label="ProofCV ana sayfa">
          <Logo />
        </Link>
        <nav className="mx-auto hidden items-center gap-1 md:flex" aria-label="Sayfa bölümleri">
          {NAV.map(([h, l]) => (
            <a key={h} href={h} className="rounded-lg px-3 py-1.5 text-[14.5px] font-medium text-soluk transition-colors hover:bg-kagit hover:text-murekkep">
              {l}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-1.5 md:flex">
          {dashboard ? (
            <Link href={dashboard} className="rounded-xl bg-petrol px-4 py-2 text-[14.5px] font-semibold text-white transition hover:bg-petrol-koyu">
              Panoma git
            </Link>
          ) : (
            <>
              <Link href="/giris" className="rounded-xl px-3.5 py-2 text-[14.5px] font-semibold transition hover:bg-kagit">
                Giriş yap
              </Link>
              <Link href="/kayit" className="rounded-xl bg-petrol px-4 py-2 text-[14.5px] font-semibold text-white transition hover:bg-petrol-koyu">
                Ücretsiz başla
              </Link>
            </>
          )}
        </div>
        <button type="button" className="ml-auto grid h-10 w-10 place-items-center rounded-xl md:hidden" aria-expanded={open} aria-label={open ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            aria-label="Menü"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-cizgi bg-yuzey p-3 shadow-lg md:hidden"
          >
            {NAV.map(([h, l]) => (
              <a key={h} href={h} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 font-medium hover:bg-kagit">
                {l}
              </a>
            ))}
            {dashboard ? (
              <Link href={dashboard} className="mt-2 block rounded-xl bg-petrol py-3 text-center text-[15px] font-semibold text-white">
                Panoma git
              </Link>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/giris" className="rounded-xl border border-cizgi py-3 text-center text-[15px] font-semibold">
                  Giriş yap
                </Link>
                <Link href="/kayit" className="rounded-xl bg-petrol py-3 text-center text-[15px] font-semibold text-white">
                  Ücretsiz başla
                </Link>
              </div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function AltBilgi() {
  return (
    <footer className="relative z-[2] border-t border-cizgi bg-yuzey">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-8 text-[14px] text-soluk">
        <Logo />
        <span>Kırklareli Üniversitesi · Yazılım Mühendisliği bitirme projesi</span>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 md:ml-auto" aria-label="Alt menü">
          {NAV.map(([h, l]) => (
            <a key={h} href={h} className="hover:text-murekkep">
              {l}
            </a>
          ))}
        </nav>
        <p className="w-full text-[12.5px]">Ekranlardaki kişi, kurum ve ilanlar örnek veridir.</p>
      </div>
    </footer>
  );
}

export function Landing() {
  return (
    <div className={styles.sayfa}>
      <UstMenu />
      <main>
        <Giris />
        <Duraklar />
        <Eslesme />
        <Ozellikler />
        <Isveren />
        <Guven />
        <Sss />
        <Varis />
      </main>
      <AltBilgi />
    </div>
  );
}
