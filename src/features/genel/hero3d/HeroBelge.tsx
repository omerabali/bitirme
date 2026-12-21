"use client";
// Açılış sayfasının girişi. Film başlığı anlatır: tek CV (sayfa) → her ilana (aranan satır işaretlenir) → özel (uçak olup yola çıkar).
// Metin, bağlantılar ve düğmeler HTML'dir; sahne yalnızca süs (aria-hidden) ve sayfa boyunca arkada kalır.
import { ArrowDown, ArrowUpRight, Check, FastForward, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SATIRLAR, SURE, gecis } from "./akis";
import styles from "./belge.module.css";
import bulut from "./bulut.webp";
import { sahneKur, type Kare, type Sahne } from "./cizim";
import cv from "./cv.webp";
import isik from "./isik.webp";

const DOSYA = { bulut: bulut.src, cv: cv.src, isik: isik.src };

/** Uçağın her bölümdeki yeri (geniş ekran): ekranın hangi yanı, ne büyüklükte, dururken nereye bakıyor. */
type Durak = { x: number; y: number; olcek: number; yon: 1 | -1 };
const DURAKLAR: Durak[] = [
  { x: 0.735, y: 0.46, olcek: 1, yon: 1 }, // giriş
  { x: 0.165, y: 0.42, olcek: 0.58, yon: 1 }, // ürün penceresi sağda
  { x: 0.81, y: 0.42, olcek: 0.62, yon: -1 }, // meslekler solda
  { x: 0.5, y: 0.3, olcek: 0.5, yon: -1 }, // adımlar (kart geniş, uçak arkasında)
  { x: 0.5, y: 0.3, olcek: 0.5, yon: -1 }, // özellikler
  { x: 0.55, y: 0.3, olcek: 0.5, yon: 1 }, // işverenler
  { x: 0.81, y: 0.42, olcek: 0.62, yon: -1 }, // güven solda
  { x: 0.18, y: 0.44, olcek: 0.6, yon: 1 }, // sorular sağda
  { x: 0.79, y: 0.47, olcek: 0.84, yon: 1 }, // son çağrı: uçak yeniden CV olur
];
/** Son bölümde film bu saniyeye geri sarar: satırı işaretli, açık CV */
const ACIK = 1.78;

const karis = (a: number, b: number, k: number) => a + (b - a) * k;

/** Film bu sayfa açıkken bir kez oynar; başka sayfadan geri dönünce ana duruştan başlar. */
let izlendi = false;

export function HeroBelge() {
  const film = useRef<HTMLDivElement>(null);
  const cip = useRef<HTMLDivElement>(null);
  const metin = useRef<HTMLDivElement>(null);
  const komut = useRef({ dur: false, gec: false });
  const [asama, setAsama] = useState<"bekliyor" | "film" | "ucus" | "resim">("bekliyor");
  const [dur, setDur] = useState(false);

  useEffect(() => {
    const kutu = film.current!, etiket = cip.current!, giris = kutu.closest("section")!;
    // Tuval her kurulumda yeniden açılır: kapatılan WebGL bağlamı aynı tuvalde geri gelmez
    let yuzey = document.createElement("canvas");
    const azalt = matchMedia("(prefers-reduced-motion: reduce)");
    let sahne: Sahne | null = null, istek = 0, kapandi = false;
    const temizlik: (() => void)[] = [];

    async function baslat() {
      if (azalt.matches) return;
      kutu.prepend(yuzey);
      try {
        const s = await sahneKur(yuzey, DOSYA);
        if (kapandi || azalt.matches) return s.kapat();
        sahne = s;
      } catch {
        if (!kapandi) setAsama("resim");
        return;
      }

      const bolumler = Array.from(kutu.closest("main")!.querySelectorAll<HTMLElement>(":scope > section"));
      let sonKare: Kare | null = null;
      // Dar ekranda kâğıt, menü ile yazının arasındaki boşluğa sığar
      let bosluk = { y: 0.27, olcek: 0.6, yazi: 0.5 };
      let merkez: number[] = [], h = innerHeight, genis = innerWidth >= 1050, dikey = innerWidth / innerHeight < 0.9;
      const olc = () => {
        h = innerHeight;
        genis = innerWidth >= 1050;
        dikey = innerWidth / h < 0.9;
        merkez = bolumler.map((b) => {
          const r = b.getBoundingClientRect();
          return r.top + scrollY + r.height / 2;
        });
        merkez[0] = h / 2;
        const ust = 62, alt = metin.current!.getBoundingClientRect().top + scrollY - 18;
        bosluk = { y: (ust + alt) / 2 / h, olcek: Math.min(0.6, ((alt - ust) / h) * 1.66), yazi: (alt + 18) / h };
        if (sahne!.boyutla() && sonKare) sahne!.ciz(sonKare);
      };
      const gozcu = new ResizeObserver(olc);
      bolumler.forEach((b) => gozcu.observe(b));
      addEventListener("resize", olc);
      const imlec = [0, 0], egim = [0, 0];
      const oynat = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        imlec[0] = e.clientX / innerWidth - 0.5;
        imlec[1] = e.clientY / innerHeight - 0.5;
      };
      addEventListener("pointermove", oynat, { passive: true });
      const kayip = () => setAsama("resim");
      yuzey.addEventListener("webglcontextlost", kayip);
      temizlik.push(() => {
        gozcu.disconnect();
        removeEventListener("resize", olc);
        removeEventListener("pointermove", oynat);
        yuzey.removeEventListener("webglcontextlost", kayip);
      });
      olc();

      let t = izlendi || scrollY > h * 0.3 ? SURE + 4 : 0;
      let saat = 3, son = performance.now(), m = scrollY + h / 2, hiz = 0, bitti = t >= SURE;
      // Başlık satırları CSS ile, filmden bağımsız gelir. Film biraz geç başladıysa kalan satırlar o kadar bekler.
      const gecen = Number(giris.querySelector("em")?.getAnimations()[0]?.currentTime ?? 9e3) / 1000;
      if (!bitti && gecen < 1.6) giris.style.setProperty("--gec", `${gecen.toFixed(2)}s`);
      setAsama(bitti ? "ucus" : "film");

      const kare = (an: number) => {
        istek = requestAnimationFrame(kare);
        const dt = Math.min(Math.max(0, an - son) / 1000, 0.05);
        son = an;
        if (komut.current.dur) return;
        saat += dt;
        const kaydir = scrollY / h;
        // "Girişi geç" filmi ileri sarar; beklemeden kaydıran ziyaretçide de film hızlanır
        t += dt * (t >= SURE ? 1 : komut.current.gec ? 9 : kaydir > 0.03 ? 4 : 1);
        if (!bitti && t >= SURE) {
          bitti = izlendi = true;
          setAsama("ucus");
        }

        const hedef = scrollY + h / 2, onceki = m;
        m += (hedef - m) * (1 - Math.exp(-dt * 7));
        hiz = karis(hiz, dt > 0 ? (m - onceki) / dt / h : 0, 0.12);
        for (const i of [0, 1]) egim[i] += (imlec[i] - egim[i]) * (1 - Math.exp(-dt * 4));

        // iki bölüm arasındaki uçuş
        let i = 0;
        while (i < merkez.length - 2 && m >= merkez[i + 1]) i++;
        const p = Math.min(1, Math.max(0, (m - merkez[i]) / (merkez[i + 1] - merkez[i])));
        const a = DURAKLAR[i] ?? DURAKLAR[8], b = DURAKLAR[i + 1] ?? DURAKLAR[8], k = gecis(0.02, 0.98, p), yay = Math.sin(Math.PI * k);
        const sonuncu = i === merkez.length - 2;
        const acilis = sonuncu ? (genis ? gecis(0.5, 1, p) : gecis(0.22, 0.6, p)) : 0;
        // Telefonda açık sayfa ekranın yarısını, uçak kanat ucundan burnuna tamamını kaplar
        const kuzey = dikey ? karis(bosluk.olcek, Math.min(0.46, bosluk.olcek), gecis(3, SURE, t) * (1 - acilis)) : genis ? 1 : 0.76;
        const yon = karis(karis(a.yon, Math.sign(b.x - a.x) || a.yon, gecis(0, 0.4, p)), b.yon, gecis(0.6, 1, p));
        const ilerleme = Math.min(1, Math.max(0, m - h / 2) / Math.max(1, merkez[merkez.length - 1] - h / 2));

        // Kart ekranın tamamını kaplıyorsa arkası görünmez, çizmeye gerek yok (giriş ve son bölüm saydamdır)
        const kapali = [i, i + 1].some((n) => {
          if (n === 0 || n === bolumler.length - 1) return false;
          const r = bolumler[n].getBoundingClientRect();
          return r.top <= 0 && r.bottom >= h && r.left <= innerWidth * 0.04 && r.right >= innerWidth * 0.96;
        });
        if (kapali) return;

        const suzul = gecis(SURE - 0.6, SURE + 0.8, t) * (1 - acilis);
        const x = genis ? karis(a.x, b.x, k) : dikey ? karis(i ? 0.5 : 0.53, 0.5, k) : karis(i ? 0.5 : 0.72, 0.5, k);
        const y = dikey ? karis(bosluk.y - 0.2 * (i ? 1 : k), 0.3, acilis) : karis(a.y, b.y, k) - 0.07 * yay;
        sonKare = {
          t: karis(Math.min(t, SURE), ACIK, acilis),
          saat,
          yer: {
            x: x + suzul * Math.sin(saat * 0.53) * 0.006,
            y: y + suzul * Math.sin(saat * 0.86) * 0.014,
            olcek: (genis ? karis(a.olcek, b.olcek, k) * (1 - 0.16 * yay) : karis(1, sonuncu ? karis(0.8, 1, acilis) : 0.8, Math.min(1, i + k))) * kuzey,
          },
          yon,
          egim: {
            x: egim[1] * 0.22 + suzul * Math.sin(saat * 0.86 + 1) * 0.05 + Math.max(-0.3, Math.min(0.3, hiz * 0.16)),
            y: egim[0] * 0.3,
            z: suzul * (Math.sin(saat * 0.61) * 0.055 - 0.04) - egim[0] * 0.14,
          },
          gun: gecis(2.3, SURE + 0.4, t) + 0.92 * gecis(0.05, 0.95, ilerleme),
          itis: 0.34 * gecis(0, SURE + 1.5, t) + 0.05 * Math.sin(saat * 0.07),
          kayma: [egim[0] * 0.16, 0.11 * ilerleme - egim[1] * 0.012],
          metin: 1 - gecis(dikey ? 0.55 : 0.2, dikey ? 1.1 : 0.9, kaydir),
          kaydir: Math.min(1, kaydir),
          yaziUst: bosluk.yazi,
          filo: gecis(SURE - 0.9, SURE + 2.4, t),
          filoGorunur: 1 - gecis(0.04, 0.36, kaydir),
          filoYer: { x: dikey ? 0.53 : genis ? DURAKLAR[0].x : 0.72, y: (dikey ? bosluk.y : DURAKLAR[0].y) - kaydir * 0.35 },
        };
        sahne!.ciz(sonKare);

        // Aranan şartın etiketi işaretlenen satırla birlikte gezer
        const g = t < 2.6 ? gecis(0.7, 1.05, t) * (1 - gecis(1.95, 2.3, t)) : 0;
        etiket.style.opacity = g.toFixed(3);
        if (g > 0) {
          const [px, py] = sahne!.nokta(dikey ? 0.62 : 0, dikey ? SATIRLAR[0][2] : (SATIRLAR[0][2] + SATIRLAR[1][3]) / 2);
          etiket.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
          etiket.toggleAttribute("data-var", t > 1.6);
        }
      };
      istek = requestAnimationFrame(kare);
    }

    function durdur() {
      cancelAnimationFrame(istek);
      temizlik.splice(0).forEach((f) => f());
      sahne?.kapat();
      sahne = null;
      yuzey.remove();
    }
    const degisti = () => {
      durdur();
      setAsama(azalt.matches ? "resim" : "bekliyor");
      yuzey = document.createElement("canvas");
      void baslat();
    };
    azalt.addEventListener("change", degisti);
    void baslat();
    return () => {
      kapandi = true;
      azalt.removeEventListener("change", degisti);
      durdur();
    };
  }, []);

  function dugme() {
    if (asama === "film" && !dur) komut.current.gec = true;
    else setDur((komut.current.dur = !dur));
  }

  return (
    <section className={styles.giris} data-asama={asama}>
      {Object.values(DOSYA).map((d) => (
        <link key={d} rel="preload" as="fetch" crossOrigin="anonymous" href={d} media="(prefers-reduced-motion: no-preference)" />
      ))}
      <div ref={film} aria-hidden="true" className={styles.film} data-asama={asama}>
        <div ref={cip} className={styles.cip}>
          <span>İlanda aranan</span> Excel
          <i><Check size={13} strokeWidth={3} /></i>
        </div>
      </div>
      <div ref={metin} className={styles.metin}>
        <p className={styles.etiket}>Staj ve ilk iş arayanlara</p>
        <h1>
          <span className={styles.satir}><span>Tek CV.</span></span>{" "}
          <span className={styles.satir}><span>Her ilana</span></span>{" "}
          <span className={styles.satir}><em>özel.</em></span>
        </h1>
        <p className={styles.aciklama}>İlanın şartlarını CV’nle karşılaştır. Eksik bilgileri tamamla, başvurunu sana özel bir CV ile gönder.</p>
        <Link href="/kayit" className={styles.basla}>Ücretsiz başla <ArrowUpRight size={21} aria-hidden /></Link>
      </div>
      <div className={styles.kontrol}>
        <a href="#demo"><ArrowDown size={18} aria-hidden /> Nasıl çalışır?</a>
        {(asama === "film" || asama === "ucus") && (
          <button type="button" onClick={dugme} aria-label={asama === "film" && !dur ? "Girişi geç" : dur ? "Animasyonu oynat" : "Animasyonu durdur"}>
            {asama === "film" && !dur ? <FastForward size={16} aria-hidden /> : dur ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
          </button>
        )}
      </div>
    </section>
  );
}
