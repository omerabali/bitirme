"use client";
// Açılış sayfası. Hikâye, 3B mahalle ve metinler acilis/ klasöründe; ortak renk ve yazı tipleri globals.css'te.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { browserDb } from "@/lib/supabase/client";
import s from "./acilis/acilis.module.css";
import { Devami } from "./acilis/Devami";
import { Hikaye } from "./acilis/Hikaye";
import type { Vakit } from "./acilis/yol";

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

export function Landing() {
  const pano = useDashboardHref();
  const [vakit, setVakit] = useState<Vakit>("aksam");
  const [durak, setDurak] = useState(0);
  const [cikis, setCikis] = useState<{ x: number; en: number; egim: number } | null>(null);
  const [altta, setAltta] = useState(false);
  const devami = useRef<HTMLDivElement>(null);
  const basla = pano ? { href: pano, yazi: "Panoma git" } : { href: "/kayit", yazi: "Ücretsiz başla" };

  // hikâye yukarı kayarken üst satır zemin rengini alır, altından yazı geçmez
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setAltta(e.isIntersecting), { rootMargin: "0px 0px -3% 0px" });
    if (devami.current) o.observe(devami.current);
    return () => o.disconnect();
  }, []);

  return (
    <div className={s.sayfa} data-vakit={vakit} data-altta={altta || undefined}>
      <header className={s.ust}>
        <Link href="/" className={s.marka} aria-label="ProofCV ana sayfa">
          ProofCV
        </Link>
        <nav aria-label="Hesap">
          <a className={s.ince} href="#isveren">
            İlan ver
          </a>
          {!pano && (
            <Link className={s.ince} href="/giris">
              Giriş yap
            </Link>
          )}
          {/* ilk ve son durakta aynı düğme zaten sahnededir */}
          {(altta || (durak > 0 && durak < 10)) && (
            <Link className={s.dug} href={basla.href}>
              {basla.yazi}
            </Link>
          )}
        </nav>
      </header>
      <main>
        <Hikaye basla={basla} onVakit={setVakit} onDurak={setDurak} onCikis={(x, en, egim) => setCikis((o) => (o && o.x === x && o.en === en && o.egim === egim ? o : { x, en, egim }))} />
        <div ref={devami}>
          <Devami cikis={cikis} />
        </div>
      </main>
      <footer className={s.dip}>
        <span className={s.marka}>ProofCV</span>
        <p>Kırklareli Üniversitesi, Yazılım Mühendisliği bitirme projesi</p>
        <nav aria-label="Alt menü">
          <a href="#isveren">İlan ver</a>
          <a href="#sss">Sorular</a>
          <Link href="/giris">Giriş yap</Link>
        </nav>
        <p>Sayfadaki kişiler, kurumlar ve ilanlar örnektir.</p>
      </footer>
    </div>
  );
}
