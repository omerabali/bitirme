// Meydanda duran CV: fon kâğıdı gibi aşağıda kıvrılıp yere serilir. Satırlar gerçek cümlelerdir ve tek tek yerine oturur.
import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, Shape, Vector2, type CanvasTexture } from "three";
import { canliMalzeme, cizgiMalzemesi, derinlikMalzemesi, parlamaMalzemesi } from "./malzeme";
import { tuvalDokusu } from "./maket";
import { BASLIK, GOVDE } from "./yazitipi";
import { Egri, kivrik, sinir, yum } from "./yollar";

/** Kâğıdın yarı eni, boyu, alttaki kıvrımın yarıçapı ve yere serilen dili (metre) */
export const KAGIT = { yari: 4.6, boy: 13, kivrim: 1.6, dil: 3.4 };
const DIK = KAGIT.boy - KAGIT.kivrim;
const YAY = (Math.PI / 2) * KAGIT.kivrim;
/** Satırların yüksekliği; ikincisi sarı satır */
export const SATIR_Y = [8.4, 6.95, 5.5, 4.05];
export const SARI = 1;
const SATIR_BOY = 0.96;
const SOL = -3.95;
/** Her satırın yerden kalkıp yerine oturduğu an */
export const KALKIS = [[1.04, 1.42], [1.16, 1.54], [1.28, 1.66], [1.4, 1.78]];
/** Sarı satırın boyandığı an */
const BOYA = [1.9, 2.6];
const PX = 110;
const YAZI_EN = 7.6;

/** Kâğıdın üstündeki (x, tepeden uzaklık) noktasının uzaydaki yeri; kâğıttan sonra zemin olarak sürer */
export function kagitYuzeyi(x: number, v: number, pay = 0): [number, number, number] {
  const R = KAGIT.kivrim;
  if (v <= DIK) return [x, KAGIT.boy - v, pay];
  if (v <= DIK + YAY) {
    const a = (v - DIK) / R;
    return [x, R - Math.sin(a) * (R - pay), R - Math.cos(a) * (R - pay)];
  }
  return [x, pay, R + v - DIK - YAY];
}

/** Hazır geometrilere bizim malzemelerin beklediği renk ve gölge alanlarını ekler */
export function donat<G extends BufferGeometry>(g: G, renk: [number, number, number] = [1, 1, 1], golge = 1): G {
  const n = g.attributes.position.count;
  const r = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) r.set([renk[0] * 255, renk[1] * 255, renk[2] * 255, 255], i * 4);
  g.setAttribute("renk", new BufferAttribute(r, 4, true));
  g.setAttribute("golge", new BufferAttribute(new Float32Array(n).fill(golge), 1));
  return g;
}
/** Gölge düşüren, ışığı canlı hesaplanan ağ */
export function canliAg(g: BufferGeometry, m: ReturnType<typeof canliMalzeme>) {
  const o = new Mesh(g, m);
  o.frustumCulled = false;
  o.layers.enable(1);
  o.userData.derinlik = derinlikMalzemesi("duz");
  return o;
}

function kagitGeometrisi() {
  const V: number[] = [];
  const N: number[] = [];
  const U: number[] = [];
  const I: number[] = [];
  const sira = [0, DIK * 0.5, DIK, ...Array.from({ length: 14 }, (_, i) => DIK + (YAY * (i + 1)) / 14), DIK + YAY + KAGIT.dil];
  sira.forEach((v, i) => {
    const a = sinir(0, (v - DIK) / KAGIT.kivrim, Math.PI / 2);
    for (const x of [-KAGIT.yari, KAGIT.yari]) {
      V.push(...kagitYuzeyi(x, v, 0.02));
      N.push(0, Math.sin(a), Math.cos(a));
      U.push(x < 0 ? 0 : 1, 1 - v / DIK);
    }
    if (i) I.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(V, 3));
  g.setAttribute("normal", new Float32BufferAttribute(N, 3));
  g.setAttribute("uv", new Float32BufferAttribute(U, 2));
  g.setIndex(I);
  return donat(g);
}
function cubuk(en: number) {
  const r = 0.34;
  const a = en / 2 - 0.07;
  const b = SATIR_BOY / 2 - 0.07;
  const s = new Shape();
  s.moveTo(-a + r, -b).lineTo(a - r, -b).quadraticCurveTo(a, -b, a, -b + r).lineTo(a, b - r).quadraticCurveTo(a, b, a - r, b).lineTo(-a + r, b).quadraticCurveTo(-a, b, -a, b - r).lineTo(-a, -b + r).quadraticCurveTo(-a, -b, -a + r, -b);
  return donat(new ExtrudeGeometry(s, { depth: 0.1, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 3, curveSegments: 6 }));
}

export type CvBilgisi = { aday: string; bolum: string; satirlar: string[] };

export class Kagit {
  readonly grup = new Group();
  readonly satirlar: Mesh[] = [];
  readonly foto: Mesh;
  readonly ipler: Mesh[] = [];
  /** Sarı satırdan caddeye inen çizgi */
  readonly inis: Mesh;
  private parlama: Mesh[] = [];
  private en = [6, 6, 6, 6];
  private yuz: CanvasTexture;
  private yazi: CanvasTexture;
  private uni = { uAd: { value: 0 }, uYazi: { value: 0 }, uBos: { value: 0 }, map: { value: null as CanvasTexture | null } };
  private satirUni: { uBoya: { value: number }; uPar: { value: number }; uEn: { value: number }; uNo: { value: number }; uYaz: { value: number }; map: { value: CanvasTexture | null } }[] = [];
  private bilgi: CvBilgisi = { aday: "", bolum: "", satirlar: ["", "", "", ""] };
  private yazilan = "";

  constructor() {
    this.yuz = tuvalDokusu(KAGIT.yari * 2 * PX, Math.round(DIK * PX), () => {});
    this.yazi = tuvalDokusu(1024, 512, () => {});
    this.uni.map.value = this.yuz;
    const kagit = canliAg(
      kagitGeometrisi(),
      canliMalzeme({
        tur: "duz",
        uni: this.uni,
        parca: `c = vec3(0.985, 0.984, 0.978) - 0.012 * fract(sin(dot(floor(vW.xy * 26.0), vec2(12.99, 78.23))) * 43758.5);
          vec3 t = texture2D(map, vU).rgb * step(0.0, vU.y);
          c = mix(c, vec3(0.78, 0.82, 0.855), t.b * uBos);
          c = mix(c, vec3(0.36, 0.42, 0.465), t.g * uYazi);
          c = mix(c, vec3(0.075, 0.137, 0.18), t.r * step(vU.x, 0.3 + uAd * 0.7));`,
      }),
    );
    (kagit.material as ReturnType<typeof canliMalzeme>).fragmentShader = (kagit.material as ReturnType<typeof canliMalzeme>).fragmentShader.replace("void main() {", "uniform sampler2D map; uniform float uAd, uYazi, uBos;\n void main() {");
    this.grup.add(kagit);

    // kâğıdı tutan çıta ve direkler
    const ahsap = canliMalzeme({ tur: "duz" });
    const cita = canliAg(donat(new CylinderGeometry(0.13, 0.13, 9.9, 14).rotateZ(Math.PI / 2), [0.82, 0.62, 0.38]), ahsap);
    cita.position.set(0, KAGIT.boy + 0.02, -0.06);
    this.grup.add(cita);
    for (const s of [-1, 1]) {
      const d = canliAg(donat(new CylinderGeometry(0.1, 0.12, KAGIT.boy + 0.3, 12), [0.76, 0.56, 0.33], 0.9), ahsap);
      d.position.set(s * 4.86, KAGIT.boy / 2 + 0.1, -0.2);
      this.grup.add(d);
    }

    // fotoğraf
    const pul = donat(new LatheGeometry([new Vector2(0, -0.1), new Vector2(0.86, -0.1), new Vector2(0.95, -0.03), new Vector2(0.95, 0.04), new Vector2(0.86, 0.11), new Vector2(0, 0.11)], 44).rotateX(Math.PI / 2), [0.74, 0.77, 0.8]);
    pul.computeVertexNormals();
    this.foto = canliAg(
      pul,
      canliMalzeme({
        tur: "duz",
        parca: "if (vY.z > 0.1) { float b = length(vY.xy - vec2(0.0, 0.2)) - 0.3; float g = length((vY.xy - vec2(0.0, -0.62)) * vec2(1.0, 1.15)) - 0.56; c = mix(c, vec3(0.94, 0.955, 0.965), smoothstep(0.012, -0.012, min(b, g)) * step(length(vY.xy), 0.84)); }",
      }),
    );
    this.grup.add(this.foto);

    // satırlar
    for (let i = 0; i < 4; i++) {
      const u = { uBoya: { value: 0 }, uPar: { value: 0 }, uEn: { value: 6 }, uNo: { value: 3 - i }, uYaz: { value: 1 }, map: { value: this.yazi } };
      this.satirUni.push(u);
      const m = canliMalzeme({
        tur: "duz",
        uni: u,
        parca: `float bx = (vY.x + uEn * 0.5) / uEn;
          float firca = uBoya * 1.1 - 0.05 + 0.02 * sin(vY.y * 23.0) + 0.012 * sin(vY.y * 61.0 + 1.0);
          float sari = step(bx, firca) * step(0.001, uBoya);
          c = mix(vec3(0.8, 0.825, 0.845), vec3(1.0, 0.835, 0.2), sari);
          parlak = 0.05 * sari;
          float y = texture2D(map, vec2((vY.x + uEn * 0.5) / ${YAZI_EN.toFixed(1)}, (vY.y / ${SATIR_BOY} + 0.5 + uNo) / 4.0)).r * uYaz * step(0.05, vY.z);
          c = mix(c, vec3(0.075, 0.137, 0.18), y);
          isima = vec3(0.55, 0.4, 0.1) * uPar * (1.0 - y); c = mix(c, c * 0.35, y * uPar);`,
      });
      m.fragmentShader = m.fragmentShader.replace("void main() {", "uniform sampler2D map; uniform float uBoya, uPar, uEn, uNo, uYaz;\n void main() {");
      const s = canliAg(cubuk(6), m);
      this.satirlar.push(s);
      this.grup.add(s);
    }
    // ipler: her satır ve fotoğraf için ikişer tane
    const ip = canliMalzeme({ tur: "duz" });
    const ipGeo = donat(new BoxGeometry(0.055, 1, 0.055), [0.62, 0.45, 0.28]);
    for (let i = 0; i < 10; i++) {
      const o = canliAg(ipGeo, ip);
      this.ipler.push(o);
      this.grup.add(o);
    }

    // sarı satırdan aşağı inip caddeye bağlanan çizgi
    const S = 13 - SATIR_Y[SARI];
    const yol = new Egri(kivrik([[2.6, S], [4.02, S], [4.02, 17.4], [0, 21.6], [0, 27.2]], 1.9));
    const en = (d: number) => 0.55 + 0.4 * yum(11, 17, d);
    this.inis = new Mesh(yol.serit(en, (x, v) => kagitYuzeyi(x, v, 0.05)), cizgiMalzemesi("yol"));
    const isik = new Mesh(yol.serit((d) => en(d) * 6, (x, v) => kagitYuzeyi(x, v, 0.09)), parlamaMalzemesi("yol", 0.55));
    const leke = new Mesh(donat(new BoxGeometry(1, 1, 0.001)), parlamaMalzemesi("leke", 0.62));
    leke.position.set(0, SATIR_Y[SARI], 0.06);
    leke.scale.set(15, 6.4, 1);
    this.parlama = [isik, leke];
    [this.inis, isik, leke].forEach((o, i) => {
      o.frustumCulled = false;
      o.renderOrder = 5 + i;
      this.grup.add(o);
    });
  }

  /** Kâğıda kimin CV'si yazılacak */
  yaz(b: CvBilgisi) {
    this.bilgi = b;
    const c = (this.yazi.image as HTMLCanvasElement).getContext("2d")!;
    c.fillStyle = "#000";
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = "#fff";
    c.textBaseline = "middle";
    // dört satır aynı boyda yazılır; en uzunu sığana kadar küçülür
    let p = 56;
    const sigan = 1024 * (7.25 / YAZI_EN) - 100;
    do c.font = `600 ${p--}px ${GOVDE}`;
    while (b.satirlar.some((m) => c.measureText(m).width > sigan) && p > 30);
    b.satirlar.forEach((m, i) => {
      c.fillText(m, 50, i * 128 + 66);
      const en = Math.max(3.4, ((c.measureText(m).width + 100) / 1024) * YAZI_EN);
      this.en[i] = en;
      this.satirUni[i].uEn.value = en;
      this.satirlar[i].geometry.dispose();
      this.satirlar[i].geometry = cubuk(en);
    });
    this.yazi.needsUpdate = true;
    this.yuzCiz();
  }
  /** Sabahki boş kâğıda ziyaretçinin adı */
  adYaz(ad: string) {
    this.yazilan = ad;
    this.yuzCiz();
  }
  private sabah = false;
  private yuzCiz() {
    const t = this.yuz.image as HTMLCanvasElement;
    const c = t.getContext("2d")!;
    const X = (x: number) => (x + KAGIT.yari) * PX;
    const Y = (y: number) => (KAGIT.boy - y) * PX;
    const ad = this.sabah ? this.yazilan : this.bilgi.aday;
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#000";
    c.fillRect(0, 0, t.width, t.height);
    c.globalCompositeOperation = "lighter";
    c.textBaseline = "alphabetic";
    const baslik = (m: string, renk: string) => {
      let p = 1.06;
      do c.font = `800 ${(p -= 0.03) * PX}px ${BASLIK}`;
      while (c.measureText(m).width > 6.05 * PX && p > 0.4);
      c.letterSpacing = `${-0.035 * p * PX}px`;
      c.fillStyle = renk;
      c.fillText(m, X(-1.72), Y(10.95));
      c.letterSpacing = "0px";
    };
    if (ad) baslik(ad, "#f00");
    if (this.sabah && !ad) baslik("Adın Soyadın", "#00f");
    c.fillStyle = "#0f0";
    c.font = `500 ${0.46 * PX}px ${GOVDE}`;
    if (!this.sabah) c.fillText(this.bilgi.bolum, X(-1.68), Y(10.2));
    c.font = `700 ${0.42 * PX}px ${GOVDE}`;
    c.fillText("Deneyim", X(SOL + 0.06), Y(9.2));
    c.fillStyle = "#00f";
    c.beginPath();
    c.arc(X(-3), Y(11), 0.95 * PX, 0, 7);
    c.fill();
    SATIR_Y.forEach((y, i) => {
      c.beginPath();
      c.roundRect(X(SOL), Y(y + SATIR_BOY / 2), [6.4, 7.2, 5.2, 6][i] * PX, SATIR_BOY * PX, 0.36 * PX);
      c.fill();
    });
    this.yuz.needsUpdate = true;
  }

  /**
   * Kurulumun `t` anı (0: boş kâğıt, 3: bitmiş CV). `sabah`: yeni gelen için boş kâğıt.
   * `isik`: sarı satırın parlaması, `inis`: çizginin kâğıttan caddeye indiği pay.
   */
  guncelle(t: number, sabah: boolean, isik: number, inis: number) {
    if (sabah !== this.sabah) {
      this.sabah = sabah;
      this.yuzCiz();
    }
    this.uni.uAd.value = sabah ? 1 : yum(0.7, 0.98, t);
    this.uni.uYazi.value = sabah ? 0.55 : yum(0.86, 1, t);
    this.uni.uBos.value = sabah ? 1 : 0;

    // sabah her şey yine yerdedir: kâğıt yeni gelen için boş
    if (sabah) t = 0;

    // fotoğraf: yuvarlanarak gelir, iple yükselir, yerine oturur
    const yuru = yum(0.04, 0.4, t);
    const kalk = yum(0.38, 0.72, t);
    const otur = yum(0.7, 0.8, t);
    const f = this.foto;
    const fx = -8.1 + (8.1 - 3) * yuru;
    f.position.set(fx, 0.97 + (11 - 0.97) * kalk, 4.7 - 3.6 * yum(0.3, 0.46, t) - 1.0 * otur + 0.06);
    f.rotation.z = -(fx + 8.1) / 0.95 + (5.1 / 0.95 - Math.PI * 2) * yum(0.36, 0.6, t);
    this.ip(0, f, 0.62, t, 0.36, 0.8);

    // satırlar: yerden kalkar, dikilir, yerine oturur
    this.satirlar.forEach((s, i) => {
      this.satirUni[i].uYaz.value = sabah ? 0 : 1;
      const [a, b] = KALKIS[i];
      const dik = yum(a, a + (b - a) * 0.3, t);
      const cik = yum(a + (b - a) * 0.18, a + (b - a) * 0.86, t);
      const o = yum(a + (b - a) * 0.8, b, t);
      const yatis = [
        [-9.4, 7.5, 0.14],
        [-3.1, 7.5, 0.03],
        [8.4, 7.6, -0.12],
        [-6.4, 8.9, 0.08],
      ][i];
      const hedef = SOL + this.en[i] / 2;
      s.position.set(yatis[0] + (hedef - yatis[0]) * dik, 0.1 + (0.75 - 0.1) * dik + (SATIR_Y[i] - 0.75) * cik, yatis[1] + (1.0 - yatis[1]) * dik - 0.92 * o);
      s.rotation.set((-Math.PI / 2) * (1 - dik), 0, yatis[2] * (1 - dik));
      this.ip(1 + i, s, this.en[i] / 2 - 0.5, t, a + (b - a) * 0.2, b);
    });
    const u = this.satirUni[SARI];
    u.uBoya.value = sabah ? 0 : yum(BOYA[0], BOYA[1], t);
    u.uPar.value = isik;
    (this.inis.material as ReturnType<typeof cizgiMalzemesi>).uniforms.uIle.value = inis;
    this.inis.visible = inis > 0.001;
    const [p, l] = this.parlama;
    (p.material as ReturnType<typeof parlamaMalzemesi>).uniforms.uIle.value = inis;
    p.visible = inis > 0.001;
    l.visible = isik > 0.01 && !sabah;
    l.position.x = SOL + this.en[SARI] / 2;
    (l.material as ReturnType<typeof parlamaMalzemesi>).uniforms.uGuc.value = 0.62 * isik;
  }
  private ip(n: number, o: Mesh, yari: number, t: number, a: number, b: number) {
    const acik = o.visible && t > a && t < b;
    [-1, 1].forEach((s, k) => {
      const i = this.ipler[n * 2 + k];
      i.visible = acik;
      if (!acik) return;
      const y0 = o.position.y + (n ? 0.4 : 0.7);
      const y1 = KAGIT.boy + 0.1;
      i.position.set(o.position.x + s * yari, (y0 + y1) / 2, o.position.z * (1 - 0.5) + 0.05);
      i.scale.y = Math.max(0.01, y1 - y0);
      i.rotation.x = Math.atan2(o.position.z, y1 - y0) * 0.9;
    });
  }
  /** Sarı satırın yarı boyu ve ortası (çevreye verdiği ışık için) */
  get sari() {
    return { x: SOL + this.en[SARI] / 2, y: SATIR_Y[SARI], yari: this.en[SARI] / 2 };
  }
  /** Askının boyadığı yer: 0 … 1 */
  static boyaPayi = (t: number) => yum(BOYA[0], BOYA[1], t);
}
