// Kâğıdın geometrisi: düz bir A4 sayfayı gerçek "dart" uçak katlarıyla katlar.
// Aynı dosya iki yerde çalışır: tarayıcıda her karede, Blender ışık hesabından önce Node'da (blender/kareler.mjs).
// Birim: 1 = 10 cm. Sayfa x: -1.05…1.05, y: 0…2.97 (burun üstte), yazılı yüz +z.

export const EN = 2.1;
export const BOY = 2.97;
const Y = EN / 2;
const DER = Math.PI / 180;

/** Bütün kat çizgileri burundan çıkar; açılar orta çizgiden ölçülür. */
const KANAT = 7.4;
const KOSE = Math.atan(Y / BOY) / DER; // sayfanın alt köşesi
export const KATLAR = [KANAT, 22.5, 45 - KANAT, 45, 45 + KANAT, 67.5, 90 - KANAT];
// [başlangıç açısı, bitiş açısı, kaç dilim]
const DILIMLER: [number, number, number][] = [
  [0, KANAT, 3],
  [KANAT, KOSE, 5],
  [KOSE, 22.5, 2],
  [22.5, 45 - KANAT, 6],
  [45 - KANAT, 45, 3],
  [45, 45 + KANAT, 3],
  [45 + KANAT, 67.5, 6],
  [67.5, 90 - KANAT, 6],
  [90 - KANAT, 90, 3],
];
const HALKA = 28; // burundan kenara nokta sayısı

export type Ag = { nokta: number; duz: Float32Array; uv: Float32Array; indis: Uint16Array };

/** Üçgen ağı. Kat çizgilerinde noktalar çift tutulur ki ışık kat boyunca keskin değişsin. */
export function agKur(): Ag {
  const duz: number[] = [], uv: number[] = [], indis: number[] = [];
  for (const yan of [1, -1]) {
    for (const [a0, a1, n] of DILIMLER) {
      const bas = duz.length / 2;
      for (let i = 0; i <= n; i++) {
        const a = (a0 + ((a1 - a0) * i) / n) * DER;
        const uzak = Math.min(BOY / Math.max(Math.cos(a), 1e-6), Y / Math.max(Math.sin(a), 1e-6));
        for (let j = 0; j <= HALKA; j++) {
          const r = uzak * (j / HALKA);
          const x = yan * Math.sin(a) * r, y = BOY - Math.cos(a) * r;
          duz.push(x, y);
          uv.push(x / EN + 0.5, 1 - y / BOY);
        }
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < HALKA; j++) {
          const p = bas + i * (HALKA + 1) + j, q = p + HALKA + 1;
          // Yazılı yüz saat yönünün tersine
          if (yan === 1) indis.push(p, p + 1, q, q, p + 1, q + 1);
          else indis.push(p, q, p + 1, q, q + 1, p + 1);
        }
    }
  }
  return { nokta: duz.length / 2, duz: new Float32Array(duz), uv: new Float32Array(uv), indis: new Uint16Array(indis) };
}

/** Katlanma durumu. Her değer 0 (düz) … 1 (katlı). Dizilerin sırası: sağ, sol. */
export type Kat = {
  kose: [number, number];
  kenar: [number, number];
  govde: number;
  kanat: number;
  /** Havada süzülen sayfanın dalgası (0 = yok) ve o anki evresi */
  dalga: number;
  evre: number;
};

const ADIM = 24;
const egriX = new Float32Array(ADIM + 1), egriZ = new Float32Array(ADIM + 1);

/** p noktalarını burundan geçen bir çizgi boyunca büker. Kat keskinleşmeden önce kâğıt rulo gibi kıvrılır. */
function buk(p: Float32Array, n: number, yan: number, aci: number, donus: number, yumusak: number) {
  if (Math.abs(donus) < 1e-4) return;
  const ux = yan * Math.sin(aci), uy = -Math.cos(aci); // çizginin yönü (burundan aşağı)
  const mx = yan * Math.cos(aci), my = Math.sin(aci); // çizgiye dik, dışa doğru
  let X = 0, Z = 0;
  const h = yumusak / ADIM;
  egriX[0] = egriZ[0] = 0;
  for (let i = 0; i < ADIM; i++) {
    const s = (i + 0.5) / ADIM, t = donus * s * s * (3 - 2 * s);
    X += Math.cos(t) * h;
    Z += Math.sin(t) * h;
    egriX[i + 1] = X;
    egriZ[i + 1] = Z;
  }
  const cs = Math.cos(donus), sn = Math.sin(donus);
  for (let i = 0; i < n; i++) {
    const k = i * 3, px = p[k], py = p[k + 1] - BOY, pz = p[k + 2];
    if (px * yan < -1e-5) continue;
    const d = px * mx + py * my;
    if (d <= 1e-5) continue;
    const c = px * ux + py * uy;
    let x: number, z: number;
    if (d >= yumusak) {
      x = X + (d - yumusak) * cs - pz * sn;
      z = Z + (d - yumusak) * sn + pz * cs;
    } else {
      const s = d / yumusak, t = donus * s * s * (3 - 2 * s), f = s * ADIM, a = Math.min(ADIM - 1, f | 0), o = f - a;
      x = egriX[a] + (egriX[a + 1] - egriX[a]) * o - pz * Math.sin(t);
      z = egriZ[a] + (egriZ[a + 1] - egriZ[a]) * o + pz * Math.cos(t);
    }
    p[k] = ux * c + mx * x;
    p[k + 1] = uy * c + my * x + BOY;
    p[k + 2] = z;
  }
}

/** Kat ilerledikçe bükülme yarıçapı küçülür: önce kıvrılır, sonra keskin iz kalır. */
const yaricap = (t: number, bas: number, son: number) => bas + (son - bas) * Math.min(1, t * 1.08) ** 0.7;

/** Ağın noktalarını verilen katlanma durumuna getirir; sonuç sayfanın kendi ekseninde. */
export function katla(ag: Ag, k: Kat, cikti: Float32Array) {
  const { nokta: n, duz } = ag;
  const sarkma = k.kanat * k.govde;
  for (let i = 0; i < n; i++) {
    const x = duz[i * 2], y = duz[i * 2 + 1];
    cikti[i * 3] = x;
    cikti[i * 3 + 1] = y;
    // Süzülen sayfa: hafif bombe ve boydan boya geçen dalga
    cikti[i * 3 + 2] = k.dalga * (0.11 * Math.sin(y * 1.55 + k.evre) + 0.05 * Math.sin(x * 1.7 - y * 0.8 + k.evre * 1.3) - 0.07 * x * x);
  }
  for (const [j, yan] of [1, -1].entries()) {
    buk(cikti, n, yan, 45 * DER, k.kose[j] * 180 * DER, yaricap(k.kose[j], 0.62, 0.035));
    buk(cikti, n, yan, 22.5 * DER, k.kenar[j] * 180 * DER, yaricap(k.kenar[j], 0.55, 0.095));
  }
  // Kanatta hafif bombe: arka kenar ve uçlar biraz yukarı kalkar
  if (sarkma > 0.001) {
    for (let i = 0; i < n; i++) {
      const x = Math.abs(cikti[i * 3]), u = (BOY - cikti[i * 3 + 1]) / BOY;
      const d = Math.max(0, x - u * BOY * Math.tan(KANAT * DER));
      cikti[i * 3 + 2] += sarkma * (0.1 * d * d + 0.05 * d * u * u);
    }
  }
  for (const yan of [1, -1]) {
    buk(cikti, n, yan, KANAT * DER, -k.kanat * 74 * DER, yaricap(k.kanat, 0.3, 0.03));
    buk(cikti, n, yan, 0, k.govde * 82 * DER, yaricap(k.govde, 0.36, 0.13)); // gövdenin altı yuvarlak: iç katlar birbirine girmesin
  }
}

export type Durus = { x: number; y: number; z: number; ex: number; ey: number; ez: number; boy: number };

/** Sayfayı ağırlık merkezinden döndürüp yerleştirir (sıra: Z → X → Y, uçaktaki yatış → yunuslama → sapma). */
export function yerlestir(p: Float32Array, n: number, d: Durus) {
  const cx = Math.cos(d.ex), sx = Math.sin(d.ex), cy = Math.cos(d.ey), sy = Math.sin(d.ey), cz = Math.cos(d.ez), sz = Math.sin(d.ez);
  for (let i = 0; i < n; i++) {
    const k = i * 3;
    const x0 = p[k] * d.boy, y0 = (p[k + 1] - BOY * 0.46) * d.boy, z0 = p[k + 2] * d.boy;
    // yatış: uçağın kendi burun ekseni (y)
    const x1 = x0 * cz + z0 * sz, z1 = -x0 * sz + z0 * cz;
    // yunuslama: x ekseni
    const y2 = y0 * cx - z1 * sx, z2 = y0 * sx + z1 * cx;
    // sapma: dikey eksen
    p[k] = x1 * cy + z2 * sy + d.x;
    p[k + 1] = y2 + d.y;
    p[k + 2] = -x1 * sy + z2 * cy + d.z;
  }
}
