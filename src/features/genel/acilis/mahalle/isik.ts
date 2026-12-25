// Günün saatleri. Mahalle her saatte aynı beyaz maket, gölgesi her saatte aynı arduvaz mavisidir; değişen yalnızca ışığın
// sıcaklığı ve gücüdür. Akşam ile sabah birbirinin aynasıdır, gece ikisinin arasında aynı renklerin koyusudur.
// Sarı bu renklere karışmaz: yalnızca CV'deki satır ve ondan çıkan yol sarıdır.
import { Color, Vector3, Vector4, Vector2, type IUniform, type Texture } from "three";

export type Saat = {
  /** Maketin gölgede ve ışıkta aldığı renk (ekran rengi) */
  golge: string;
  isik: string;
  /** Ağaç, pencere, tente gibi renkli yerlerin kendi rengini koruma payı */
  kroma: number;
  /** Ufkun sol ve sağ rengi, göğün tepesi */
  ufuk: [string, string];
  tepe: string;
  /** Meydandaki nesnelere vuran ışık (doğrusal renk): güneş, gök, yerden yansıyan */
  gunes: [number, number, number];
  gok: [number, number, number];
  yer: [number, number, number];
  /** Yanan pencereler ve çizginin parlaması */
  gece: number;
};

export const SAATLER = {
  aksam: { golge: "#7383a6", isik: "#fff2de", kroma: 0.8, ufuk: ["#ffe3bd", "#f6d8c6"], tepe: "#b9cce4", gunes: [2.75, 2.35, 1.82], gok: [0.5, 0.58, 0.78], yer: [0.52, 0.46, 0.42], gece: 0 },
  alaca: { golge: "#56658f", isik: "#efd9db", kroma: 0.72, ufuk: ["#fbc8a8", "#d6b7c6"], tepe: "#8a9cc8", gunes: [1.25, 0.88, 0.8], gok: [0.42, 0.46, 0.7], yer: [0.32, 0.28, 0.34], gece: 0.3 },
  gece: { golge: "#0a1426", isik: "#33496f", kroma: 0.5, ufuk: ["#20304f", "#17243d"], tepe: "#0b1529", gunes: [0.07, 0.1, 0.18], gok: [0.045, 0.062, 0.115], yer: [0.016, 0.022, 0.04], gece: 1 },
  safak: { golge: "#5d6d97", isik: "#f6dcd2", kroma: 0.72, ufuk: ["#ffd2ab", "#f1bfb4"], tepe: "#9fb1d8", gunes: [1.9, 1.35, 1.05], gok: [0.42, 0.47, 0.7], yer: [0.36, 0.3, 0.3], gece: 0.1 },
  sabah: { golge: "#7a8dac", isik: "#fff8ee", kroma: 0.85, ufuk: ["#ffeccf", "#efe3e0"], tepe: "#bfd3e8", gunes: [2.6, 2.4, 2.08], gok: [0.56, 0.65, 0.82], yer: [0.46, 0.45, 0.45], gece: 0 },
} satisfies Record<string, Saat>;

/** Güneşe doğru yön: sol önden ve yukarıdan. Evlerin pişirilmiş gölgesiyle aynı taraf */
export const GUNES = new Vector3(-0.56, 0.7, 0.44).normalize();

const renk = (h: string) => new Color().setStyle(h, "srgb-linear" as never);

/** Bütün malzemelerin ortak değerleri; tek yerden değişir */
export const ORTAK = {
  uGoz: { value: new Vector3() },
  uGolgeR: { value: [new Color(), new Color()] },
  uIsikR: { value: [new Color(), new Color()] },
  uUfukA: { value: [new Color(), new Color()] },
  uUfukB: { value: [new Color(), new Color()] },
  uTepe: { value: [new Color(), new Color()] },
  /** x: kroma, y: gece */
  uAy: { value: [new Vector2(), new Vector2()] },
  /** Sisin başı ve sonu (metre); kamera belirler */
  uSis: { value: new Vector2(100, 300) },
  uGunR: { value: [new Vector3(), new Vector3()] },
  uGok: { value: [new Vector3(), new Vector3()] },
  uYer: { value: [new Vector3(), new Vector3()] },
  uGunes: { value: GUNES },
  /** Işık cephesi: eşik, yükseklik payı, uzaklık payı, yumuşaklık */
  uEsik: { value: new Vector4(1e4, 0, 0, 1) },
  uBant: { value: new Vector3() },
  /** Caddenin ekseni (z → x), çizginin ulaştığı z ve ışığının gücü */
  uYol: { value: null as Texture | null },
  uHat: { value: new Vector2(-1e3, 1) },
  uDal: { value: Array.from({ length: 6 }, () => new Vector4()) },
  uDalI: { value: [0, 0, 0, 0, 0, 0] },
  /** Kâğıttaki sarı satırın ortası, yarı boyu ve parlaması */
  uSatir: { value: new Vector4(0, 0, 0, 1) },
  uSatirI: { value: 0 },
  /** Ustaların iki projektörü (yer ve güç); gece başlarken söner */
  uProj: { value: [new Vector4(), new Vector4()] },
  /** Evlerin akşam yanan pencereleri; onlar da gece söner */
  uLamba: { value: 0 },
  uZaman: { value: 0 },
} satisfies Record<string, IUniform>;

/** İki saati yerleştirir; aradaki cepheyi `cephe` ilerletir */
export function saatiKur(a: Saat, b: Saat, cephe: { esik: number; y: number; z: number; yumusak: number }, bant: [number, number, number]) {
  [a, b].forEach((s, i) => {
    ORTAK.uGolgeR.value[i].copy(renk(s.golge));
    ORTAK.uIsikR.value[i].copy(renk(s.isik));
    ORTAK.uUfukA.value[i].copy(renk(s.ufuk[0]));
    ORTAK.uUfukB.value[i].copy(renk(s.ufuk[1]));
    ORTAK.uTepe.value[i].copy(renk(s.tepe));
    ORTAK.uAy.value[i].set(s.kroma, s.gece);
    ORTAK.uGunR.value[i].set(...s.gunes);
    ORTAK.uGok.value[i].set(...s.gok);
    ORTAK.uYer.value[i].set(...s.yer);
  });
  ORTAK.uEsik.value.set(cephe.esik, cephe.y, cephe.z, cephe.yumusak);
  ORTAK.uBant.value.set(...bant);
}

/** Her parça gölgelendiricisinin başına eklenen kısım */
export const GLSL_ORTAK = /* glsl */ `
uniform vec3 uGoz, uGolgeR[2], uIsikR[2], uUfukA[2], uUfukB[2], uGunR[2], uGok[2], uYer[2], uGunes, uBant;
uniform vec4 uEsik, uDal[6], uSatir, uProj[2];
uniform vec2 uAy[2], uSis, uHat;
uniform float uSatirI, uZaman, uLamba, uDalI[6];
uniform sampler2D uYol;
varying vec3 vW;

/** 0: birinci saat, 1: ikinci saat */
float saatPayi() {
  float x = clamp(0.5 + 0.5 * (uEsik.x - (vW.y * uEsik.y + vW.z * uEsik.z)) / uEsik.w, 0.0, 1.0);
  return x * x * (3.0 - 2.0 * x);
}
vec3 yuzeyYonu() {
  vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
  return dot(n, uGoz - vW) < 0.0 ? -n : n;
}
/** Yıldızlar, pencereler ve yanan çizgi: 0 gündüz, 1 gece */
float gecePayi(float m) { return mix(uAy[0].y, uAy[1].y, m); }
/** Maket rengini saatin gölge ve ışık rengine çevirir */
vec3 boya(vec3 c, vec3 golge, vec3 isik, float kroma) {
  float l = dot(c, vec3(0.3, 0.59, 0.11)), koyu = smoothstep(0.1, 0.5, l);
  // koyu renkler koyu kalır, maviler gölgenin mavisiyle ikiye katlanmaz; yoksa petrol gök mavisine döner
  kroma *= mix(0.37, 1.0, koyu) * (1.0 - 0.5 * clamp((c.b - c.r) / max(l, 0.03), 0.0, 1.0));
  return mix(golge, isik, clamp(l * l * 0.55 + l * 0.45, 0.0, 1.0)) * mix(0.54, 1.0, koyu) * mix(vec3(1.0), c / max(l, 0.03), kroma);
}
float parcaUzaklik(vec2 p, vec4 s) {
  vec2 a = p - s.xy, b = s.zw - s.xy;
  return length(a - b * clamp(dot(a, b) / dot(b, b), 0.0, 1.0));
}
/** Yanan çizginin ve satırın çevreye verdiği ışık */
vec3 cizgiIsigi(vec3 n) {
  float d = vW.x - textureLod(uYol, vec2((vW.z + 140.0) / 320.0, 0.5), 0.0).r;
  float acik = smoothstep(uHat.x + 5.0, uHat.x - 8.0, vW.z) * smoothstep(-107.0, -97.0, vW.z);
  float egim = 0.3 + 0.7 * max(0.0, dot(n, normalize(vec3(-d, 1.6 - vW.y, 0.0))));
  float i = acik * egim / (1.0 + d * d * 0.045 + vW.y * vW.y * 0.09);
  for (int k = 0; k < 6; k++) {
    float r = parcaUzaklik(vW.xz, uDal[k]);
    i += uDalI[k] * 0.8 / (1.0 + r * r * 0.16 + vW.y * vW.y * 0.2);
  }
  vec3 s = uSatir.xyz + vec3(clamp(vW.x - uSatir.x, -uSatir.w, uSatir.w), 0.0, 0.5) - vW;
  float r2 = dot(s, s);
  i += uSatirI * (0.25 + 0.75 * max(0.0, dot(n, normalize(s)))) * 1.5 / (1.0 + r2 * 0.035);
  return vec3(1.0, 0.66, 0.2) * i;
}
/** Projektörlerin kâğıda ve meydana vuran sıcak ışığı */
vec3 projektor(vec3 n) {
  float i = 0.0;
  for (int k = 0; k < 2; k++) {
    if (uProj[k].w < 0.004) continue;
    vec3 d = uProj[k].xyz - vW, y = normalize(vec3(0.0, 6.2, -113.0) - uProj[k].xyz);
    float r2 = dot(d, d);
    d /= sqrt(r2);
    i += uProj[k].w * max(0.0, dot(n, d)) * smoothstep(0.32, 0.86, dot(-d, y)) / (1.0 + r2 * 0.008);
  }
  return vec3(1.0, 0.84, 0.6) * i;
}
/** Ufkun kendisi hangi saatte? Uzaktaki sis onunla döner, yoksa göğün altında çizgi kalır */
float ufukPayi() {
  float x = clamp(0.5 + 0.5 * (uEsik.x - (26.0 * uEsik.y - 330.0 * uEsik.z)) / uEsik.w, 0.0, 1.0);
  return x * x * (3.0 - 2.0 * x);
}
vec3 ufuk(int i) {
  float x = normalize(vW - uGoz).x;
  return i == 0 ? mix(uUfukA[0], uUfukB[0], smoothstep(-0.55, 0.55, x)) : mix(uUfukA[1], uUfukB[1], smoothstep(-0.55, 0.55, x));
}
vec3 pusla(vec3 c, float m) {
  m = ufukPayi();
  float kum = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5;
  return mix(c, mix(ufuk(0), ufuk(1), m), smoothstep(uSis.x, uSis.y, distance(vW.xz, uGoz.xz))) + kum / 220.0;
}
/** Işığı Blender'da pişirilmiş yüzeyler: evler, iş yerleri, yollar */
vec3 maketRengi(vec3 c, vec3 n) {
  float m = saatPayi();
  vec3 r = mix(boya(c, uGolgeR[0], uIsikR[0], uAy[0].x), boya(c, uGolgeR[1], uIsikR[1], uAy[1].x), m);
  float gece = gecePayi(m);
  if (gece > 0.004) r += c * cizgiIsigi(n) * gece;
  r += c * projektor(n) * 0.5;
  return r + uBant * c * 4.0 * m * (1.0 - m);
}
`;

/** Meydanda ışığı canlı hesaplanan nesneler için: güneş, gök ve yumuşak gölge */
export const GLSL_GOLGE = /* glsl */ `
uniform sampler2D uGolge;
varying vec3 vG;
float golgePayi(vec3 n) {
  vec3 p = vG * 0.5 + 0.5;
  if (p.x < 0.01 || p.x > 0.99 || p.y < 0.01 || p.y > 0.99 || p.z > 1.0) return 1.0;
  float pay = 0.0012 + 0.0035 * (1.0 - max(dot(n, uGunes), 0.0));
  float don = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
  float engel = 0.0, say = 0.0;
  for (int i = 0; i < 8; i++) {
    float r = sqrt((float(i) + 0.5) / 8.0) * 0.02, a = float(i) * 2.39996 + don;
    float z = textureLod(uGolge, p.xy + vec2(cos(a), sin(a)) * r, 0.0).r;
    if (z < p.z - pay) { engel += z; say += 1.0; }
  }
  if (say < 0.5) return 1.0;
  float yay = clamp((p.z - engel / say) * 0.14, 0.0009, 0.02), isik = 0.0;
  for (int i = 0; i < 16; i++) {
    float r = sqrt((float(i) + 0.5) / 16.0) * yay, a = float(i) * 2.39996 + don;
    isik += step(p.z - pay, textureLod(uGolge, p.xy + vec2(cos(a), sin(a)) * r, 0.0).r);
  }
  return isik / 16.0;
}
vec3 canliRenk(vec3 yuzey, vec3 n, float ao, float parlak) {
  float m = saatPayi(), g = golgePayi(n), nl = dot(n, uGunes);
  vec3 gun = mix(uGunR[0], uGunR[1], m), gok = mix(uGok[0], uGok[1], m), yer = mix(uYer[0], uYer[1], m);
  vec3 a = yuzey * yuzey;
  vec3 c = a * (mix(yer, gok, n.y * 0.5 + 0.5) * ao + gun * 0.42 * max(0.0, mix(nl, nl * 0.62 + 0.38, 0.4)) * mix(0.16, 1.0, g) * mix(1.0, ao, 0.4));
  float gece = gecePayi(m);
  if (gece > 0.004) c += a * cizgiIsigi(n) * gece * mix(0.6, 1.0, ao) * 0.85;
  c += a * projektor(n) * mix(0.5, 1.0, ao);
  vec3 y = normalize(normalize(uGoz - vW) + uGunes);
  c += gun * g * parlak * pow(max(dot(n, y), 0.0), 34.0);
  c += uBant * a * 4.0 * m * (1.0 - m) * 0.5;
  c = c / (1.0 + max(c - 0.88, 0.0) * 0.6);
  return pusla(sqrt(max(c, 0.0)), m);
}
`;
