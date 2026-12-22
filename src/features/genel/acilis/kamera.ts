// Giriş filminin kamerası. Her poz "resmin şu noktası karenin şurasında, bu kadar yakın" diye yazılır;
// CSS dönüşümü yüzdeyle üretildiği için her ekran genişliğinde aynı kadrajı verir.
import { RH, RW } from "./gorsel";

type Nokta = readonly [x: number, y: number];
/** t: ms · bak: resim pikseli · yer: karedeki yeri (0-1) · yakin: büyütme · egim: derece */
type Poz = { t: number; bak: Nokta; yer: Nokta; yakin: number; egim: number };

/** Filmin süresi: kamera bu anda geniş plana oturur */
export const KAMERA_SURE = 4800;

const SON = { t: KAMERA_SURE, bak: [RW / 2, RH / 2], yer: [0.5, 0.5], yakin: 1, egim: 0 } as const satisfies Poz;

/** Geniş ekran: başlık solda durduğu için satır karenin sağında tutulur */
export const GENIS: Poz[] = [
  { t: 0, bak: [748, 1246], yer: [0.665, 0.655], yakin: 2.3, egim: -4 },
  { t: 1300, bak: [905, 1196], yer: [0.655, 0.63], yakin: 2.2, egim: -3.6 },
  { t: 2300, bak: [1290, 1040], yer: [0.6, 0.55], yakin: 1.62, egim: -1.8 },
  { t: 3200, bak: [1396, 838], yer: [0.53, 0.525], yakin: 1.16, egim: -0.4 },
  { t: 4000, bak: [1374, 782], yer: [0.508, 0.505], yakin: 1.034, egim: 0 },
  SON,
];
/** Tablet ve telefon: yazı üstte, sahne altta; satır ortada tutulur */
export const DAR: Poz[] = [
  { t: 0, bak: [790, 1230], yer: [0.515, 0.66], yakin: 2.05, egim: -4 },
  { t: 1300, bak: [930, 1186], yer: [0.515, 0.64], yakin: 1.95, egim: -3.6 },
  { t: 2300, bak: [1270, 1040], yer: [0.515, 0.54], yakin: 1.4, egim: -1.8 },
  { t: 3200, bak: [1388, 846], yer: [0.51, 0.52], yakin: 1.12, egim: -0.4 },
  { t: 4000, bak: [1370, 784], yer: [0.504, 0.505], yakin: 1.03, egim: 0 },
  SON,
];

export function pozCss({ bak, yer, yakin, egim }: Omit<Poz, "t">) {
  const a = (egim * Math.PI) / 180;
  const x = yer[0] * RW - yakin * (Math.cos(a) * bak[0] - Math.sin(a) * bak[1]);
  const y = yer[1] * RH - yakin * (Math.sin(a) * bak[0] + Math.cos(a) * bak[1]);
  return `translate(${((x / RW) * 100).toFixed(3)}%, ${((y / RH) * 100).toFixed(3)}%) rotate(${egim.toFixed(3)}deg) scale(${yakin.toFixed(4)})`;
}

/** Pozların arasını köşesiz geçer (Catmull-Rom); uçlarda hız sıfırdır, kamera yumuşak kalkar ve durur */
export function kameraKareleri(pozlar: Poz[], adet = 72): Keyframe[] {
  const deger = (p: Poz) => [p.bak[0], p.bak[1], p.yer[0], p.yer[1], Math.log(p.yakin), p.egim];
  const D = pozlar.map(deger);
  const hiz = D.map((d, i) => (i === 0 || i === D.length - 1 ? d.map(() => 0) : d.map((_, k) => (D[i + 1][k] - D[i - 1][k]) / (pozlar[i + 1].t - pozlar[i - 1].t))));
  const top = pozlar[pozlar.length - 1].t;
  return Array.from({ length: adet + 1 }, (_, n) => {
    const t = (n / adet) * top;
    const i = Math.min(pozlar.length - 2, Math.max(0, pozlar.findIndex((p) => p.t > t) - 1));
    const h = pozlar[i + 1].t - pozlar[i].t;
    const u = Math.min(1, (t - pozlar[i].t) / h);
    const v = D[i].map((a, k) => {
      const b = D[i + 1][k];
      return (2 * u ** 3 - 3 * u ** 2 + 1) * a + (u ** 3 - 2 * u ** 2 + u) * h * hiz[i][k] + (3 * u ** 2 - 2 * u ** 3) * b + (u ** 3 - u ** 2) * h * hiz[i + 1][k];
    });
    return n === adet ? { offset: 1, transform: pozCss(SON) } : { offset: n / adet, transform: pozCss({ bak: [v[0], v[1]], yer: [v[2], v[3]], yakin: Math.exp(v[4]), egim: v[5] }) };
  });
}
