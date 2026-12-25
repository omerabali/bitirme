"use client";
// Açılışın hikâyesi: akşam meydanda kurulan CV, gece mahalleden geçen sarı satır, sabah kapılara giden yol.
// Buradaki yazılar gerçek HTML'dir; arkadaki 3B mahalleyi ve kaydırmayı sahneleme.ts yürütür.
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./acilis.module.css";
import { EksikKarti, EslesmeKarti, SurumKarti } from "./Kartlar";
import { Portre } from "./Portre";
import type { IsYeriAdi } from "./mahalle/isyeri";
import { DAR, Sahneleme } from "./sahneleme";
import { kare, VARLIK } from "./varlik";
import { kacSart, kagittaki, KISILER, mahalleSirasi, sariSatir, SECENEKLER, tutan } from "./veri";
import type { Vakit } from "./yol";

type Props = {
  /** Kayıt düğmelerinin gittiği yer (giriş yapmış kullanıcıda pano) */
  basla: { href: string; yazi: string };
  onVakit: (v: Vakit) => void;
  onDurak: (i: number) => void;
  onCikis: (x: number, en: number, egim: number) => void;
};

const Oynat = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="M4 2.6v10.8a.8.8 0 0 0 1.2.7l8.9-5.4a.8.8 0 0 0 0-1.4L5.2 1.9A.8.8 0 0 0 4 2.6z" fill="currentColor" />
  </svg>
);
const Durdur = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z" fill="currentColor" />
  </svg>
);
/** Satır satır açılan başlık */
const Satirlar = ({ children }: { children: ReactNode[] }) => children.map((c, i) => <span key={i} className={s.s}><span>{c}</span></span>);

/** Metni harf harf yazar; "hareketi azalt" açıksa bir anda */
function useYazim(metin: string, calis: boolean) {
  const [n, setN] = useState({ metin: "", adet: 0 });
  useEffect(() => {
    if (!calis) return;
    const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const z = setInterval(() => setN((o) => (o.metin !== metin ? { metin, adet: az ? metin.length : 1 } : o.adet < metin.length ? { metin, adet: o.adet + 1 } : o)), 38);
    return () => clearInterval(z);
  }, [metin, calis]);
  return n.metin === metin ? metin.slice(0, n.adet) : "";
}

/** Kâğıttaki CV her durakta bu aralıkla başka bir mesleğe döner (milisaniye) */
const DONUS: Record<number, number> = { 1: 2600, 2: 5200, 3: 3600, 4: 3600 };
/** Sayfa açılırken kâğıtta duran kişi ve mahalledeki sıra */
const ILK = { cv: kagittaki(KISILER[SECENEKLER[0]]), sira: mahalleSirasi(null) };

export function Hikaye({ basla, onVakit, onDurak, onCikis }: Props) {
  // ziyaretçi birini seçene kadar CV kendiliğinden meslekten mesleğe döner
  const [secilen, setSecilen] = useState<IsYeriAdi | null>(null);
  const [donen, setDonen] = useState(0);
  const [aktif, setAktif] = useState(0);
  const [durak, setDurak] = useState(0);
  const [vakit, setVakit] = useState<Vakit>("aksam");
  const [oynuyor, setOynuyor] = useState(false);
  const [sahneDurumu, setSahneDurumu] = useState<"bekler" | "canli" | "kareler">("bekler");
  const [ad, setAd] = useState("");

  const bolum = useRef<HTMLElement>(null);
  const sahne = useRef<HTMLDivElement>(null);
  const tual = useRef<HTMLDivElement>(null);
  const tik = useRef<HTMLOutputElement>(null);
  const soru = useRef<HTMLParagraphElement>(null);
  const motor = useRef<Sahneleme>(null);
  const haber = useRef({ onVakit, onDurak, onCikis });
  useEffect(() => {
    haber.current = { onVakit, onDurak, onCikis };
  });

  useEffect(() => {
    const k = sahne.current!;
    const hep = (q: string) => Array.from(k.querySelectorAll<HTMLElement>(q));
    const m = new Sahneleme(
      { bolum: bolum.current!, sahne: k, tual: tual.current!, sozler: hep("article"), tik: tik.current!, vakitler: hep("[data-vakit]"), igneler: hep("[data-igne]"), soru: soru.current! },
      {
        soz: (i, konum) => {
          setAktif(i);
          // duraktan ayrılırken kâğıt sıradaki kişiye geçer
          if (i < 0 && konum > 1 && konum < 4) setDonen((n) => n + 1);
        },
        durak: (i) => (setDurak(i), haber.current.onDurak(i)),
        vakit: (v) => (setVakit(v), haber.current.onVakit(v)),
        oynuyor: setOynuyor,
        sahne: setSahneDurumu,
        cikis: (x, en, egim) => haber.current.onCikis(x, en, egim),
      },
      { ...ILK },
      VARLIK,
    );
    motor.current = m;
    return () => {
      m.kapat();
      motor.current = null;
    };
  }, []);

  useEffect(() => {
    if (secilen || !DONUS[aktif] || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const z = setInterval(() => setDonen((n) => n + 1), DONUS[aktif]);
    return () => clearInterval(z);
  }, [aktif, secilen]);

  // hazır karelerde kâğıt hep ilk kişinindir
  const kim = secilen ?? SECENEKLER[sahneDurumu === "kareler" ? 0 : donen % SECENEKLER.length];
  const kisi = KISILER[kim];
  const sira = mahalleSirasi(secilen);
  // gece mahalleye inen satır, sabah ilk kapıyı açan kişinindir
  const kagitta = durak > 4 ? sira[0] : kim;
  useEffect(() => motor.current?.goster(kagittaki(KISILER[kagitta])), [kagitta]);
  useEffect(() => motor.current?.sec(mahalleSirasi(secilen)), [secilen]);

  const cevap = useYazim(`${sariSatir(kisi)}.`, aktif === 2);
  const [gorulen, setGorulen] = useState(false);
  if (aktif === 9 && !gorulen) setGorulen(true);

  const an = (i: number, ek = "") => ({ className: `${s.an} ${ek} ${aktif === i ? s.ac : ""}`, inert: aktif !== i });

  return (
    <section ref={bolum} id="hikaye" className={s.hikaye} aria-label="Bir CV’nin akşamdan sabaha hikâyesi">
      <div ref={sahne} className={s.sahne}>
        <picture className={s.ilkKare} data-gizli={sahneDurumu === "canli" || undefined}>
          <source media={DAR} srcSet={kare(0, true)} />
          <img src={kare(0, false)} alt="" fetchPriority="high" />
        </picture>
        <div ref={tual} className={s.tual} data-acik={sahneDurumu === "canli" || undefined} aria-hidden />
        {sahneDurumu === "kareler" &&
          Array.from({ length: 11 }, (_, i) => (
            <picture key={i} className={s.durakKaresi} data-acik={durak === i || undefined}>
              <source media={DAR} srcSet={kare(i, true)} />
              <img src={kare(i, false)} alt="" loading="lazy" />
            </picture>
          ))}
        <i className={s.perdelik} aria-hidden />
        <i className={s.esik} aria-hidden />

        <ul className={s.igneler} data-acik={(aktif === 5 && sahneDurumu === "canli") || undefined} aria-label="Uyan ilanlar">
          {sira.map((id, n) => {
            const k = KISILER[id];
            return (
              // anahtar sıradır: iğnenin mahalledeki yeri sabit kalır, içindeki ilan değişir
              <li key={n} data-igne className={s.igne} style={{ transitionDelay: `${0.12 + [5, 3, 1, 4, 2, 0][n] * 0.13}s` }}>
                <div>
                  <Portre no={k.portre} />
                  <b>{k.kisa}</b>
                  <small>{kacSart(tutan(k))}</small>
                </div>
              </li>
            );
          })}
        </ul>
        <p ref={soru} className={`${s.soru} ${s.ustada}`} data-acik={(aktif === 2 && sahneDurumu === "canli") || undefined} aria-hidden>
          Nerede, ne kadar, ne yaptın?
        </p>

        <article {...an(0, s.giris)}>
          <h1>
            <span className={s.sol}>
              <Satirlar>{["CV’ni", "akşam kur,"]}</Satirlar>
            </span>{" "}
            <span className={s.sag}>
              <Satirlar>{["sabah", "başvur."]}</Satirlar>
            </span>
          </h1>
          <div className={s.alt}>
            <p>Mesleğin ne olursa olsun, CV’ni satır satır kur. Hangi ilanın hangi şartını karşıladığını başvurmadan gör.</p>
            <div className={s.dugmeler}>
              <Link className={s.dug} href={basla.href}>
                {basla.yazi}
              </Link>
              <button type="button" data-oynat className={`${s.dug} ${s.hayalet}`} onClick={() => motor.current?.oynat()}>
                <Oynat />
                Bir dakikada izle
              </button>
            </div>
          </div>
        </article>

        <article {...an(1)}>
          <h2>
            <Satirlar>{["Önce kim", "olduğun."]}</Satirlar>
          </h2>
          <p>Adın, şehrin, okulun. Boş sayfaya bakmazsın, adım adım kısa bir form doldurursun.</p>
          <fieldset className={s.secim}>
            <legend>Kimin CV’sini kuralım?</legend>
            <div>
              {SECENEKLER.map((id) => (
                <button key={id} type="button" aria-pressed={secilen === id} data-simdi={kim === id || undefined} onClick={() => setSecilen(secilen === id ? null : id)}>
                  <Portre no={KISILER[id].portre} />
                  {KISILER[id].meslek}
                </button>
              ))}
            </div>
          </fieldset>
        </article>

        <article {...an(2)}>
          <h2>
            <Satirlar>{["Sonra ne", "yaptığın."]}</Satirlar>
          </h2>
          <p>Staj, gönüllü iş, yaz işi, hepsi sayılır. Her birini tek cümleyle yazarsın.</p>
          <p className={`${s.soru} ${s.akista}`} aria-hidden>
            Nerede, ne kadar, ne yaptın?
          </p>
          <div className={s.alanKutu}>
            <span>Deneyim, ikinci satır</span>
            <p>
              <b>{cevap}</b>
              <i />
            </p>
          </div>
        </article>

        <article {...an(3)}>
          <h2>
            <Satirlar>{["Sarı satır", "senin kanıtın."]}</Satirlar>
          </h2>
          <p>İlandaki bir şartı karşılayan cümlen işaretlenir. Yazmadığın görev, tarih, kurum ya da sertifika eklenmez.</p>
        </article>

        <article {...an(4)}>
          <h2>
            <Satirlar>{["Işıklar söner,", "satır yanar."]}</Satirlar>
          </h2>
          <p>CV’n; şehrine, çalışma türüne ve mesleğine uyan ilanlarla şart şart karşılaştırılır.</p>
        </article>

        <article {...an(5)}>
          <h2>
            <Satirlar>{["Uyan ilanlarda", "ışık yanar."]}</Satirlar>
          </h2>
          <p>Her ilanda kaç şartın tamam olduğunu ve neyin eksik kaldığını görürsün.</p>
        </article>

        <article {...an(6)}>
          <h2>
            <Satirlar>{["Sabah olur,", "çizgi yola döner."]}</Satirlar>
          </h2>
          <p>Her ilanın kapısına bir yol gider. Hangisi sana açık, yürümeden görürsün.</p>
        </article>

        <article {...an(7, s.kartli)}>
          <h2>
            <Satirlar>{[`${KISILER[sira[0]].nin} satırı`, "kapıyı açtı."]}</Satirlar>
          </h2>
          <EslesmeKarti kisi={KISILER[sira[0]]} />
        </article>

        <article {...an(8, s.kartli)}>
          <h2>
            <Satirlar>{["Eksik şartı", "uydurmayız."]}</Satirlar>
          </h2>
          <p>Adayda varsa satırı kendi ekler. Yoksa eksik görünür.</p>
          <EksikKarti key={sira[1]} kisi={KISILER[sira[1]]} />
        </article>

        <article {...an(9, s.kartli)}>
          <h2>
            <Satirlar>{["Her ilana", "ayrı sürüm."]}</Satirlar>
          </h2>
          <p>Ana CV olduğu gibi kalır. Bu ilana uyan satırları öne alır, ayrı kaydedersin.</p>
          <SurumKarti key={sira[2]} kisi={KISILER[sira[2]]} acik={gorulen} />
        </article>

        <article {...an(10, s.sonSoz)}>
          <h2>
            <Satirlar>{["Sıra sende."]}</Satirlar>
          </h2>
          <p>Meydandaki kâğıt boş, ustalar hazır. Adını yaz, ilk satır yerine otursun.</p>
          <label className={s.adin}>
            <span>Adın</span>
            <input
              type="text"
              maxLength={24}
              autoComplete="off"
              spellCheck={false}
              placeholder="Adın Soyadın"
              value={ad}
              onChange={(e) => {
                setAd(e.target.value);
                motor.current?.ad(e.target.value.trim());
              }}
            />
          </label>
          <div className={s.dugmeler}>
            <Link className={s.dug} href={basla.href}>
              {basla.yazi}
            </Link>
            <a className={`${s.dug} ${s.hayalet}`} href="#isveren">
              İlan ver
            </a>
          </div>
        </article>

        <div className={s.saat}>
          <button type="button" data-oynat className={s.oynat} aria-label={oynuyor ? "Hikâyeyi durdur" : "Hikâyeyi oynat"} aria-pressed={oynuyor} onClick={() => motor.current?.oynat()}>
            {oynuyor ? <Durdur /> : <Oynat />}
          </button>
          <output ref={tik} className={s.tik} aria-hidden>
            19.30
          </output>
          <div className={s.hat}>
            {(
              [
                ["aksam", "Akşam", 0],
                ["gece", "Gece", 4],
                ["sabah", "Sabah", 6],
              ] as const
            ).map(([v, yazi, i]) => (
              <button key={v} type="button" data-vakit={v} aria-current={vakit === v} onClick={() => motor.current?.git(i)}>
                <i />
                <span>{yazi}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
