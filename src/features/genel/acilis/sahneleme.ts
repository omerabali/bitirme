// Kaydırmayı sahneye çevirir: her karede hikâyenin neresinde olduğumuzu bulur, 3B mahalleyi çizdirir,
// yazıları sırasıyla açar, saati ve ilan iğnelerini yerine koyar. React yalnızca `olay`larla haberdar olur.
import type { Ekran, IsYeriAdi, Mahalle } from "./mahalle";
import type { CvBilgisi } from "./mahalle/kagit";
import { BOY, durakYeri, PLAN, saatYaz, sinir, SON_DURAK, ton, VAKIT_BASI, vakitBul, yerBul, yum, type Vakit } from "./yol";

/** Stil dosyasındaki sorgularla aynı: telefon ve dik ekranda sahne üstte, söz alttadır; tablette başlık solda toplanır */
export const DAR = "(max-width: 760px), (max-aspect-ratio: 11/10)";
const YIGIN = "(max-aspect-ratio: 145/100) and (min-width: 761px)";

export type Parcalar = {
  bolum: HTMLElement;
  sahne: HTMLElement;
  /** 3B sahnenin tuvali bunun içine konur */
  tual: HTMLElement;
  sozler: HTMLElement[];
  tik: HTMLElement;
  vakitler: HTMLElement[];
  igneler: HTMLElement[];
  soru: HTMLElement;
};
export type Olay = {
  /** Görünen söz; yoldayken -1 */
  soz: (i: number, konum: number) => void;
  durak: (i: number) => void;
  vakit: (v: Vakit) => void;
  oynuyor: (b: boolean) => void;
  /** `canli`: 3B sahne açıldı, `kareler`: açılamadı, hazır kareler gösterilir */
  sahne: (d: "canli" | "kareler") => void;
  /** Yolun sahneden çıkıp sayfada devam ettiği yer (piksel) */
  cikis: (x: number, en: number, egim: number) => void;
};

export class Sahneleme {
  private az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private mahalle: Mahalle | null = null;
  private ekran: Ekran = { w: 0, h: 0, dar: false, yigin: false, ust: 0, alan: [] };
  private bas = 0;
  private yer: number | null = null;
  private son = performance.now();
  private kareNo = 0;
  private bitti = false;
  private oynat_: number | null = null;
  private fare = { x: 0, y: 0, hx: 0, hy: 0 };
  private simdi = { soz: -2, durak: -1, vakit: "" as Vakit | "", saat: "", bolum: -1 };
  private hiz = { n: 0, t: 0, kademe: 0 };
  private sil: (() => void)[] = [];
  private gozle: ResizeObserver;

  constructor(
    private p: Parcalar,
    private olay: Olay,
    private icerik: { cv: CvBilgisi; sira: IsYeriAdi[] },
    varlik: { kok: string; uzanti: string },
  ) {
    p.bolum.style.height = `calc(${BOY} * 100svh + 100svh)`;
    const dinle = <K extends keyof WindowEventMap>(ad: K, f: (e: WindowEventMap[K]) => void, s?: AddEventListenerOptions) => {
      addEventListener(ad, f, s);
      this.sil.push(() => removeEventListener(ad, f, s));
    };
    dinle("resize", this.olc);
    dinle("load", this.olc);
    dinle("pointermove", (e) => {
      this.fare.hx = (e.clientX / innerWidth - 0.5) * 2;
      this.fare.hy = (e.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
    // kullanıcı sayfayı eline alınca kendi oynatması durur
    dinle("wheel", this.dur, { passive: true });
    dinle("touchstart", this.dur, { passive: true });
    dinle("keydown", (e) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", "Tab", " "].includes(e.key) && !(e.target as HTMLElement).closest?.("[data-oynat]")) this.dur();
    });
    dinle("pointerdown", (e) => {
      if (!(e.target as HTMLElement).closest?.("[data-oynat]")) this.dur();
    });
    this.gozle = new ResizeObserver(this.olc);
    p.sozler.forEach((s) => this.gozle.observe(s));
    this.olc();
    this.kareNo = requestAnimationFrame(this.kare);
    this.yukle(varlik);
  }

  private async yukle(varlik: { kok: string; uzanti: string }) {
    // geliştirme kipinde bileşen iki kez kurulur; ilki hiçbir şey indirmeden kapanır
    await new Promise((r) => setTimeout(r));
    if (this.bitti) return;
    if (!document.createElement("canvas").getContext("webgl2")) return this.olay.sahne("kareler");
    try {
      const { mahalleKur } = await import("./mahalle");
      const tual = document.createElement("canvas");
      const m = await mahalleKur(tual, { ...varlik, ...this.icerik });
      if (this.bitti) return m.kapat();
      this.p.tual.replaceChildren(tual);
      this.mahalle = m;
      if (this.ad_) m.ad(this.ad_);
      // indirme sürerken seçim değişmiş olabilir
      m.sec(this.icerik.sira);
      m.cevir(this.icerik.cv);
      this.olc();
      this.kareCiz(0);
      this.olay.sahne("canli");
    } catch (e) {
      console.warn("3B sahne açılamadı, hazır kareler kullanılıyor:", e);
      if (!this.bitti) this.olay.sahne("kareler");
    }
  }

  kapat() {
    this.bitti = true;
    cancelAnimationFrame(this.kareNo);
    this.gozle.disconnect();
    this.sil.forEach((f) => f());
    this.mahalle?.kapat();
    this.p.tual.replaceChildren();
  }

  /** Kâğıtta kimin CV'si duracak */
  goster(cv: CvBilgisi) {
    if (this.icerik.cv.aday === cv.aday) return;
    this.icerik.cv = cv;
    this.mahalle?.cevir(cv);
  }
  /** İş yerleri mahallede hangi sırayla duracak */
  sec(sira: IsYeriAdi[]) {
    if (this.icerik.sira.join() === sira.join()) return;
    this.icerik.sira = sira;
    this.mahalle?.sec(sira);
  }
  private ad_ = "";
  /** Sabahki boş kâğıda ziyaretçinin adı */
  ad(m: string) {
    this.ad_ = m;
    this.mahalle?.ad(m);
  }

  private olc = () => {
    const { sahne, bolum, sozler } = this.p;
    const w = sahne.clientWidth;
    const h = sahne.clientHeight;
    if (!w || !h) return;
    const dar = matchMedia(DAR).matches;
    const yigin = !dar && matchMedia(YIGIN).matches;
    const ust = dar ? (w <= 760 ? 58 : 70) / h : 0;
    const alan = sozler.map((s) => (dar ? sinir(0.28, (h - s.offsetHeight - Math.max(14, h * 0.023) - 58) / h, 0.76) : 1));
    this.ekran = { w, h, dar, yigin, ust, alan };
    this.bas = bolum.getBoundingClientRect().top + scrollY;
    if (this.mahalle) {
      const cikis = this.mahalle.cikis(this.ekran);
      sahne.style.setProperty("--yolx", `${cikis[0].toFixed(1)}px`);
      this.olay.cikis(...cikis);
    }
  };

  private hedef = () => sinir(0, (scrollY - this.bas) / (this.ekran.h || 1), BOY);
  private kaydir = (s: number, davranis: ScrollBehavior) => scrollTo({ top: this.bas + s * this.ekran.h, behavior: davranis });
  git(durak: number) {
    this.kaydir(durakYeri(durak), this.az ? "auto" : "smooth");
  }
  oynat() {
    if (this.oynat_ !== null) return this.dur();
    let s = this.hedef();
    if (s >= PLAN[PLAN.length - 1].bas - 0.02) {
      s = 0;
      this.kaydir(0, "instant");
    }
    this.oynat_ = s;
    this.olay.oynuyor(true);
  }
  private dur = () => {
    if (this.oynat_ === null) return;
    this.oynat_ = null;
    this.olay.oynuyor(false);
  };

  private kare = (an: number) => {
    const gecen = (an - this.son) / 1000;
    const dt = Math.min(0.1, gecen);
    this.son = an;
    if (this.oynat_ !== null) {
      const p = PLAN.find((q) => this.oynat_! < q.son - 1e-4);
      if (!p) this.dur();
      else {
        this.oynat_ += ((p.son - p.bas) / (p.saniye || 1)) * Math.min(0.25, gecen);
        this.kaydir(this.oynat_, "instant");
        if (this.oynat_ >= durakYeri(SON_DURAK)) this.dur();
      }
    }
    this.kareCiz(dt);
    this.kareNo = requestAnimationFrame(this.kare);
  };

  private kareCiz(dt: number) {
    const { ekran, p, simdi, fare } = this;
    if (!ekran.w) return;
    const h = this.hedef();
    this.yer = this.yer === null || this.az ? h : this.yer + (h - this.yer) * (1 - Math.exp(-dt * 7));
    if (Math.abs(h - this.yer) < 4e-4) this.yer = h;
    const y = yerBul(this.yer);
    const { parca, u, konum } = y;
    const k = this.az ? Math.round(konum) : konum;
    const gorunur = scrollY < this.bas + (BOY + 1) * ekran.h;

    if (this.mahalle && gorunur && !document.hidden) {
      fare.x += (fare.hx - fare.x) * Math.min(1, dt * 4);
      fare.y += (fare.hy - fare.y) * Math.min(1, dt * 4);
      this.mahalle.ciz({ k, dt: this.az ? 0 : dt, mx: this.az ? 0 : fare.x, my: this.az ? 0 : fare.y, hemen: this.az, ekran });
      this.kaliteAyarla(dt);
    }

    // söz durağa varırken açılır, ayrılırken kapanır
    const soz = parca.bekler || u < 0.1 ? parca.durak : u > 0.88 ? parca.durak + 1 : -1;
    if (soz !== simdi.soz) this.olay.soz((simdi.soz = soz), konum);
    const durak = parca.bekler || u < 0.5 ? parca.durak : parca.durak + 1;
    if (durak !== simdi.durak) this.olay.durak((simdi.durak = durak));
    const vakit = vakitBul(konum);
    if (vakit !== simdi.vakit) this.olay.vakit((simdi.vakit = vakit));

    const saat = saatYaz(y);
    if (saat !== simdi.saat) p.tik.textContent = simdi.saat = saat;
    const sinirlar = [0, ...VAKIT_BASI, 1];
    p.vakitler.forEach((v, n) => {
      const o = sinir(0, (y.oran - sinirlar[n]) / (sinirlar[n + 1] - sinirlar[n]), 1);
      v.style.setProperty("--o", o.toFixed(4));
      v.dataset.dolu = o * v.offsetWidth > 44 ? "1" : "";
    });
    p.sahne.style.setProperty("--ton", ton(k));
    // perde yalnızca yazı varken iner; ilk karede yazı doğrudan sahnenin üstünde durur, son karede alt kenar sayfaya karışır
    const yazili = parca.bekler ? 1 : 1 - yum(0.04, 0.26, u) * (1 - yum(0.7, 0.92, u));
    p.sahne.style.setProperty("--perde", (ekran.dar ? 1 : k < 0.7 ? 0 : yazili).toFixed(3));
    p.sahne.style.setProperty("--son", yum(9.3, 9.9, k).toFixed(3));
    if (ekran.dar) {
      const i = Math.min(SON_DURAK - 1, Math.floor(k));
      const a = ekran.alan;
      p.sahne.style.setProperty("--alan", (a[i] + (a[i + 1] - a[i]) * yum(0, 1, k - i)).toFixed(4));
    }

    // gece uyan ilanlar ve soruyu soran usta sahnedeki yerlerini izler
    if (soz === 5 && this.mahalle)
      p.igneler.forEach((g, n) => {
        const [x, t] = this.mahalle!.igne(n, ekran);
        const en = (g.firstElementChild as HTMLElement).offsetWidth;
        g.style.translate = `${x.toFixed(1)}px ${t.toFixed(1)}px`;
        // caddenin solundakiler sola, sağındakiler sağa açılır; ekranın dışına taşmaz
        const sol = n % 2 ? x - 18 : x + 18 - en;
        g.style.setProperty("--kay", `${(sinir(10, sol, ekran.w - en - 10) - x).toFixed(1)}px`);
      });
    if (soz === 2 && this.mahalle && !ekran.dar) {
      const [x, t] = this.mahalle.soran(ekran);
      p.soru.style.translate = `${Math.min(x, ekran.w - p.soru.offsetWidth - 16).toFixed(1)}px calc(${t.toFixed(1)}px - 100%)`;
    }
  }

  /** Ekran kartı yetişmiyorsa sahne biraz daha az nokta çizer */
  private kaliteAyarla(dt: number) {
    const z = this.hiz;
    if (z.kademe > 2 || dt <= 0) return;
    z.n++;
    z.t += dt;
    if (z.n < 45) return;
    if (z.t / z.n > 0.028) this.mahalle?.kalite([1.25, 1, 0.75][z.kademe++]);
    z.n = z.t = 0;
  }
}
