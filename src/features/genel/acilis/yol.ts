// Kaydırma planı: hikâye on bir durakta anlatılır. Durakta sahne bekler, aralarda kamera yol alır.
// "Konum" 3.5 ise 3. durakla 4. durağın tam ortasındayız.

export const sinir = (a: number, x: number, b: number) => Math.max(a, Math.min(b, x));
export const yum = (a: number, b: number, x: number) => {
  const t = sinir(0, (x - a) / (b - a), 1);
  return t * t * (3 - 2 * t);
};

/** Her durağın bekleme ve bir sonrakine gidiş boyu (ekran yüksekliği cinsinden) */
const BOYLAR: [bekle: number, git: number][] = [
  [0.3, 1],
  [0.6, 1.1],
  [0.6, 1],
  [0.6, 1.35],
  [0.55, 1.3],
  [0.75, 1.35],
  [0.5, 1.2],
  [0.95, 1.1],
  [0.95, 1.1],
  [0.95, 1.2],
  [0.8, 0],
];
/** Durakların saati (gece yarısından sonrası 24'ü geçer, dakika) */
const DAKIKA = [1170, 1185, 1220, 1300, 1480, 1575, 1890, 1950, 1965, 1980, 1995];
/** Kendi oynarken durakta ve yolda geçen saniye */
const OKUMA = [2, 3.8, 4.2, 3.4, 3, 4, 2.2, 4.4, 4.2, 4.8, 0];
const GIDIS = [3.2, 3.6, 3.2, 3.6, 3.4, 3.6, 3, 2.8, 2.8, 3];

export type Parca = { durak: number; bekler: boolean; bas: number; son: number; saniye: number };
export const PLAN: Parca[] = [];
let toplam = 0;
BOYLAR.forEach(([bekle, git], i) => {
  PLAN.push({ durak: i, bekler: true, bas: toplam, son: (toplam += bekle), saniye: OKUMA[i] });
  if (git) PLAN.push({ durak: i, bekler: false, bas: toplam, son: (toplam += git), saniye: GIDIS[i] });
});
/** Hikâyenin kaydırma boyu (ekran yüksekliği) */
export const BOY = toplam;
export const SON_DURAK = BOYLAR.length - 1;

export type Yer = { parca: Parca; u: number; konum: number; oran: number };
/** Kaydırmanın `s` ekran boyu ilerisi hikâyenin neresi? */
export function yerBul(s: number): Yer {
  const x = sinir(0, s, BOY);
  const parca = PLAN.find((p) => x <= p.son) ?? PLAN[PLAN.length - 1];
  const u = sinir(0, (x - parca.bas) / (parca.son - parca.bas), 1);
  return { parca, u, konum: parca.bekler ? parca.durak : parca.durak + u, oran: x / BOY };
}
/** Durağa giderken varılacak kaydırma yeri */
export function durakYeri(i: number) {
  const p = PLAN.find((q) => q.bekler && q.durak === i)!;
  return i === 0 ? 0 : p.bas + (p.son - p.bas) * 0.35;
}

/** "19.30" biçiminde hikâyenin saati */
export function saatYaz({ parca, u }: Yer) {
  const a = DAKIKA[parca.durak];
  const d = Math.floor((parca.bekler ? a : a + (DAKIKA[parca.durak + 1] - a) * u) + 0.01) % 1440;
  return `${String(Math.floor(d / 60)).padStart(2, "0")}.${String(d % 60).padStart(2, "0")}`;
}

/** Günün üç bölümü: yazı renkleri ve alttaki saat çubuğu buna göre değişir */
export type Vakit = "aksam" | "gece" | "sabah";
/** Sahnenin karardığı ve ağardığı konum */
const GUN_DONUMU = [3.43, 5.31];
export const vakitBul = (konum: number): Vakit => (konum < GUN_DONUMU[0] ? "aksam" : konum < GUN_DONUMU[1] ? "gece" : "sabah");
/** Saat çubuğunun üç parçasının başladığı yer (0 … 1) */
export const VAKIT_BASI = GUN_DONUMU.map((k) => {
  const p = PLAN.find((q) => !q.bekler && q.durak === Math.floor(k))!;
  return (p.bas + (p.son - p.bas) * (k % 1)) / BOY;
});

/** Sahnenin ortalama rengi: yazıların arkasındaki hafif perde bu renktedir, sahneyle birlikte döner */
const TONLAR: [konum: number, r: number, g: number, b: number][] = [
  [0, 243, 232, 222],
  [1, 242, 231, 222],
  [2, 236, 223, 220],
  [3, 236, 218, 219],
  [3.2, 230, 211, 215],
  [3.38, 192, 176, 188],
  [3.46, 84, 92, 122],
  [3.62, 48, 62, 95],
  [3.9, 36, 49, 78],
  [5, 38, 53, 84],
  [5.14, 46, 60, 92],
  [5.27, 88, 91, 114],
  [5.36, 200, 184, 188],
  [5.5, 233, 215, 209],
  [6, 235, 219, 213],
  [6.7, 237, 235, 233],
  [7, 235, 236, 236],
  [9, 235, 236, 236],
  [10, 240, 238, 236],
];
export function ton(konum: number) {
  const j = TONLAR.findIndex((t) => t[0] > konum);
  if (j === 0) return TONLAR[0].slice(1).join();
  if (j < 0) return TONLAR[TONLAR.length - 1].slice(1).join();
  const [a, b] = [TONLAR[j - 1], TONLAR[j]];
  const t = (konum - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map((n) => Math.round(a[n] + (b[n] - a[n]) * t)).join();
}
