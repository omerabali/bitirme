// Bütün yüzeyler. Üç aile var: ışığı pişirilmiş maket (ev, iş yeri, yol), ışığı canlı hesaplanan meydan (kâğıt, kukla, iskele)
// ve sarı çizgi. Hepsi aynı saatten (isik.ts) beslenir; mahalle bu yüzden tek yer gibi görünür.
import { AdditiveBlending, Color, CustomBlending, DoubleSide, ShaderMaterial, SrcColorFactor, Vector2, Vector3, Vector4, ZeroFactor, type IUniform, type Texture } from "three";
import { GLSL_GOLGE, GLSL_ORTAK, ORTAK } from "./isik";

type Secenek = { nokta: string; parca: string; uni?: Record<string, IUniform>; ek?: Partial<ShaderMaterial> };
const kur = ({ nokta, parca, uni = {}, ek = {} }: Secenek) => {
  const m = new ShaderMaterial({ uniforms: { ...ORTAK, ...uni }, vertexShader: nokta, fragmentShader: `precision highp float;\n${GLSL_ORTAK}\n${parca}` });
  return Object.assign(m, ek);
};
const YER = "vec4 w = modelMatrix * vec4(position.xyz, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;";
const COK = "vec4 w = modelMatrix * instanceMatrix * vec4(position.xyz, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;";
export const srgb = (h: string) => new Color().setStyle(h, "srgb-linear" as never);
const SON = "gl_FragColor = vec4(pusla(maketRengi(c, n), saatPayi()), 1.0);";

/** Mahallenin evleri: gece çizgi yanından geçince pencereleri yanar */
export const evMalzemesi = (map: Texture, olcek: number, merkez: [number, number, number], pencere: [number, number, number, number]) =>
  kur({
    nokta: `varying vec2 vU; varying vec3 vW, vY; varying vec3 vEv; uniform float uOlcek; uniform vec3 uMerkez;
      void main() { vU = uv; vY = position.xyz * uOlcek + uMerkez; vEv = vec3(instanceMatrix[3].xz, floor(fract(sin(dot(instanceMatrix[3].xz, vec2(12.99, 78.23))) * 43758.5) * 97.0)); ${COK} }`,
    parca: `varying vec2 vU; varying vec3 vY, vEv; uniform sampler2D map; uniform vec4 uPencere;
      void main() {
        vec3 ham = texture2D(map, vU).rgb, c = 1.0 - pow(1.0 - ham, vec3(1.34)), n = yuzeyYonu();
        float m = saatPayi();
        vec3 r = maketRengi(c, n);
        float gece = gecePayi(m);
        if (gece > 0.02 || uLamba > 0.01) {
          bool yan = abs(n.x) > abs(n.z);
          // yalnız cam: tente ve kapı da mavidir ama camın yeşili daha azdır
          float fark = ham.b - ham.r, cam = smoothstep(0.05, 0.13, fark) * smoothstep(0.3, 0.25, fark) * smoothstep(0.03, 0.055, ham.b - ham.g) * step(abs(n.y), 0.4);
          float sira = yan ? floor(vY.z / uPencere.z + uPencere.w) + (n.x > 0.0 ? 40.0 : 80.0) : floor(vY.x / uPencere.x + uPencere.y);
          float kat = floor((vY.y - 0.3) / 2.85);
          float h = fract(sin(dot(vec3(sira, kat, floor(vEv.z + 0.5)), vec3(12.99, 78.23, 37.72))) * 43758.5);
          float yakin = smoothstep(75.0, 14.0, abs(vEv.x));
          float acik = step(h, 0.06 + 0.5 * yakin) * smoothstep(uHat.x + 6.0, uHat.x - 12.0, vEv.y - h * 20.0);
          acik = max(acik * gece, step(fract(h * 7.3), 0.3) * uLamba);
          r = mix(r, vec3(1.0, 0.76, 0.42) * (0.86 + 0.3 * fract(h * 37.0)), cam * acik);
        }
        gl_FragColor = vec4(pusla(r, m), 1.0);
      }`,
    uni: { map: { value: map }, uOlcek: { value: olcek }, uMerkez: { value: new Vector3(...merkez) }, uPencere: { value: new Vector4(...pencere) } },
  });

/** İş yerleri ve çatıları: gece ilan uyarsa içerisi aydınlanır */
export const isYeriMalzemesi = (map: Texture, olcek: number, merkez: [number, number, number], cati = false) =>
  kur({
    nokta: `varying vec2 vU; varying vec3 vW, vY; uniform float uOlcek; uniform vec3 uMerkez; void main() { vU = uv; vY = position.xyz * uOlcek + uMerkez; ${YER} }`,
    parca: `varying vec2 vU; varying vec3 vY; uniform sampler2D map; uniform float uOpak, uIc;
      void main() {
        vec3 c = texture2D(map, vU).rgb, n = yuzeyYonu();
        float m = saatPayi(), gece = gecePayi(m);
        vec3 r = maketRengi(c, n);
        ${cati ? "" : "float ic = step(abs(vY.x), 5.42) * step(abs(vY.z), 4.1) * step(0.09, vY.y) * step(vY.y, 3.4); r += c * vec3(1.0, 0.7, 0.34) * ic * uIc * gece * 1.15;"}
        gl_FragColor = vec4(pusla(r, m), uOpak);
      }`,
    uni: { map: { value: map }, uOpak: { value: 1 }, uIc: { value: 0 }, uOlcek: { value: olcek }, uMerkez: { value: new Vector3(...merkez) } },
  });

/** Köşe rengi pişirilmiş küçük parçalar: ağaç, araba, lamba, vinç */
export const renkliMalzeme = (cok = false) =>
  kur({ nokta: `attribute vec4 renk; varying vec3 vC, vW; void main() { vC = renk.rgb; ${cok ? COK : YER} }`, parca: `varying vec3 vC; void main() { vec3 c = vC, n = yuzeyYonu(); ${SON} }` });

/** Zemin ve yollar; meydanın canlı gölgesini de alır */
export const zeminMalzemesi = (renk: string, oncelik = 0, cok = false) =>
  kur({
    nokta: `varying vec3 vW, vG; uniform mat4 uGolgeM; void main() { ${cok ? COK : YER} vG = (uGolgeM * w).xyz; }`,
    parca: `${GLSL_GOLGE} uniform vec3 uRenk; void main() { vec3 n = vec3(0.0, 1.0, 0.0), c = uRenk; float g = golgePayi(n); c *= mix(vec3(0.6, 0.66, 0.71), vec3(1.0), g); ${SON} }`,
    uni: { uRenk: { value: srgb(renk) }, uGolge: GOLGE.doku, uGolgeM: GOLGE.matris },
    ek: { side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -oncelik, polygonOffsetUnits: -oncelik },
  });

/** Yere düşen yumuşak leke: altındaki rengi koyultur */
export const lekeMalzemesi = (map: Texture, cok = false, guc = 1) =>
  kur({
    nokta: `varying vec2 vU; varying vec3 vW; void main() { vU = uv; ${cok ? COK : YER} }`,
    parca: `varying vec2 vU; uniform sampler2D map; uniform float uGuc;
      void main() {
        float a = texture2D(map, vU).r * uGuc;
        a *= 1.0 - smoothstep(uSis.x, uSis.y, distance(vW.xz, uGoz.xz));
        vec3 ton = vec3(0.5, 0.56, 0.68);
        gl_FragColor = vec4(mix(vec3(1.0), ton, a), 1.0);
      }`,
    uni: { map: { value: map }, uGuc: { value: guc } },
    ek: { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcColorFactor } as Partial<ShaderMaterial>,
  });

/** Caddenin orta çizgisi: akşam beyaz, gece ucu ilerledikçe yanar, sabah sarı boyalıdır. Yolda uv.x < uIle kadarı sarıdır; uTas'tan öncesi beyazken hiç görünmez */
export const cizgiMalzemesi = (mod: "cadde" | "yol") =>
  kur({
    nokta: `varying vec2 vU; varying vec3 vW; void main() { vU = uv; ${YER} }`,
    parca: `varying vec2 vU; uniform float uIle, uTas;
      void main() {
        ${mod === "cadde" ? "bool sari = vW.z < uHat.x; float uc = smoothstep(9.0, 0.0, uHat.x - vW.z);" : "bool sari = vU.x < uIle; float uc = 0.0; if (!sari && vU.x < uTas) discard;"}
        float m = saatPayi(), gece = gecePayi(m), orta = 1.0 - abs(vU.y - 0.5) * 2.0;
        if (!sari) { gl_FragColor = vec4(pusla(maketRengi(vec3(1.0), vec3(0.0, 1.0, 0.0)) * 1.03, m), 1.0); return; }
        vec3 gunduz = pusla(vec3(1.0, 0.831, 0.18) * mix(vec3(0.86), vec3(1.0), dot(mix(uIsikR[0], uIsikR[1], m), vec3(0.34))), m);
        vec3 yanan = mix(vec3(1.0, 0.76, 0.2), vec3(1.0, 0.96, 0.78), smoothstep(0.15, 0.85, orta) * (0.75 + 0.25 * uc) + uc * 0.3);
        gl_FragColor = vec4(mix(gunduz, yanan, smoothstep(0.05, 0.6, gece)), 1.0);
      }`,
    uni: { uIle: { value: 1 }, uTas: { value: 0 } },
    ek: { side: DoubleSide },
  });

/** Yanan çizginin çevresindeki parıltı (üstüne eklenen ışık) */
export const parlamaMalzemesi = (mod: "cadde" | "yol" | "leke" | "lamba", guc = 1) =>
  kur({
    nokta: `varying vec2 vU; varying vec3 vW; void main() { vU = uv; ${YER} }`,
    parca: `varying vec2 vU; uniform float uIle, uGuc;
      void main() {
        ${mod === "lamba" ? "float gece = 1.0, a;" : "float gece = gecePayi(saatPayi()), a;"}
        ${
          mod === "cadde"
            ? "if (vW.z > uHat.x + 6.0) discard; a = (0.35 * exp(-pow((vU.y - 0.5) * 4.6, 2.0)) + 0.65 * exp(-pow((vU.y - 0.5) * 10.0, 2.0))) * smoothstep(uHat.x + 6.0, uHat.x - 4.0, vW.z); a += exp(-pow((vU.y - 0.5) * 7.0, 2.0) - pow((vW.z - uHat.x) * 0.16, 2.0));"
            : mod === "yol"
              ? "a = (0.35 * exp(-pow((vU.y - 0.5) * 4.6, 2.0)) + 0.65 * exp(-pow((vU.y - 0.5) * 10.0, 2.0))) * smoothstep(uIle, uIle - 0.08, vU.x);"
              : "vec2 q = (vU - 0.5) * 2.0; a = pow(max(0.0, 1.0 - dot(q, q)), 2.4);"
        }
        gl_FragColor = vec4(vec3(1.0, 0.68, 0.2) * a * gece * uGuc, 1.0);
      }`,
    uni: { uIle: { value: 1 }, uGuc: { value: guc } },
    ek: { transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide },
  });

/* ---------- Işığı canlı hesaplananlar ---------- */
/** Güneşten bakan derinlik resmi; meydandaki her şey buradan gölge alır */
export const GOLGE = { doku: { value: null as Texture | null }, matris: { value: null as unknown } } satisfies Record<string, IUniform>;

/** Kol ve bacakların omuzdan, kalçadan dönmesi */
const EKLEM = `attribute float parca; uniform vec4 uKol; uniform vec2 uBacak;
  void dondur(inout vec3 p, inout vec3 n, vec3 e, vec2 a) {
    p -= e; float c = cos(a.y), s = sin(a.y); mat2 y = mat2(c, s, -s, c); p.xy = y * p.xy; n.xy = y * n.xy;
    c = cos(a.x); s = sin(a.x); y = mat2(c, -s, s, c); p.yz = y * p.yz; n.yz = y * n.yz; p += e;
  }
  void eklem(inout vec3 p, inout vec3 n, vec4 kol, vec2 bacak) {
    if (parca < 0.5) return;
    if (parca < 1.5) dondur(p, n, vec3(-0.232, 0.905, 0.0), vec2(kol.x, -kol.y));
    else if (parca < 2.5) dondur(p, n, vec3(0.232, 0.905, 0.0), vec2(kol.z, kol.w));
    else if (parca < 3.5) dondur(p, n, vec3(-0.108, 0.455, 0.0), vec2(bacak.x, 0.0));
    else dondur(p, n, vec3(0.108, 0.455, 0.0), vec2(bacak.y, 0.0));
  }`;
/** Yürüyen kalabalık: her kuklanın kendi adımı var */
const ADIM = `attribute vec2 adim; uniform float uZaman;
  void yuru(inout vec3 p, inout vec3 n) { float s = sin(uZaman * adim.y * 5.2 + adim.x); eklem(p, n, vec4(-s * 0.55, 0.06, s * 0.55, 0.06), vec2(s * 0.62, -s * 0.62)); }`;
const CANLI_SON = "vN = normalize(mat3(MODEL) * n); vec4 w = MODEL * vec4(p, 1.0); vW = w.xyz; vG = (uGolgeM * w).xyz; gl_Position = projectionMatrix * viewMatrix * w;";

type Canli = { tur: "duz" | "kukla" | "kalabalik"; tanim?: string; parca?: string; uni?: Record<string, IUniform>; ek?: Partial<ShaderMaterial> };
/** `parca` içinde c (yüzey rengi), n (yön), ao, parlak ve isima değiştirilebilir; `tanim` onun kullandığı değerleri tanıtır */
export function canliMalzeme({ tur, tanim = "", parca = "", uni = {}, ek }: Canli) {
  const model = tur === "kalabalik" ? "modelMatrix * instanceMatrix" : "modelMatrix";
  return kur({
    nokta: `attribute vec4 renk; attribute float golge; varying vec3 vW, vG, vN, vC, vY; varying vec2 vU; varying float vA; uniform mat4 uGolgeM;
      ${tur === "duz" ? "" : EKLEM} ${tur === "kalabalik" ? ADIM : ""}
      void main() { vec3 p = position.xyz, n = normal.xyz; vC = renk.rgb; vA = golge; vU = uv; vY = p;
        ${tur === "kukla" ? "eklem(p, n, uKol, uBacak);" : tur === "kalabalik" ? "yuru(p, n);" : ""} ${CANLI_SON.replaceAll("MODEL", `(${model})`)} }`,
    parca: `${GLSL_GOLGE} varying vec3 vN, vC, vY; varying vec2 vU; varying float vA; ${tanim}
      void main() { vec3 c = vC, n = normalize(vN); float ao = vA, parlak = 0.0; vec3 isima = vec3(0.0); ${parca} gl_FragColor = vec4(canliRenk(c, n, ao, parlak) + isima, 1.0); }`,
    uni: { uGolge: GOLGE.doku, uGolgeM: GOLGE.matris, ...(tur === "kukla" ? { uKol: { value: new Vector4() }, uBacak: { value: new Vector2() } } : {}), ...uni },
    ek,
  });
}
/** Gölge geçişinde kullanılan sade eş */
export function derinlikMalzemesi(tur: Canli["tur"], uni: Record<string, IUniform> = {}) {
  const model = tur === "kalabalik" ? "modelMatrix * instanceMatrix" : "modelMatrix";
  return new ShaderMaterial({
    uniforms: { uZaman: ORTAK.uZaman, ...uni },
    vertexShader: `${tur === "duz" ? "" : EKLEM} ${tur === "kalabalik" ? ADIM.replace("uniform float uZaman;", "uniform float uZaman;") : ""}
      void main() { vec3 p = position.xyz, n = normal.xyz; ${tur === "kukla" ? "eklem(p, n, uKol, uBacak);" : tur === "kalabalik" ? "yuru(p, n);" : ""} gl_Position = projectionMatrix * viewMatrix * ${model} * vec4(p, 1.0); }`,
    fragmentShader: "void main() { gl_FragColor = vec4(1.0); }",
    side: DoubleSide,
  });
}

/** Ufuk çizgisinin üstü; gece birkaç yıldız */
export const gokMalzemesi = () =>
  kur({
    // gün batarken önce tepe kararır, ufuk en son; sabah ufuk önce ağarır
    nokta: `varying vec2 vU; varying vec3 vW; void main() { vU = uv; ${YER} vW.y = 26.0 - w.y * 0.26; }`,
    parca: `varying vec2 vU; uniform vec3 uTepe[2];
      void main() {
        float m = saatPayi(), gece = smoothstep(0.35, 0.9, gecePayi(m));
        vec3 c = mix(mix(ufuk(0), ufuk(1), m), mix(uTepe[0], uTepe[1], m), smoothstep(0.02, 0.62, vU.y));
        vec2 g = floor(vU * vec2(420.0, 90.0)); float h = fract(sin(dot(g, vec2(12.99, 78.23))) * 43758.5);
        vec2 f = fract(vU * vec2(420.0, 90.0)) - 0.5;
        c += step(0.988, h) * smoothstep(0.22, 0.0, length(f * vec2(1.0, 0.86))) * smoothstep(0.06, 0.3, vU.y) * gece * (0.35 + 0.65 * fract(h * 91.0));
        gl_FragColor = vec4(c + (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) - 0.5) / 220.0, 1.0);
      }`,
    ek: { depthWrite: false },
  });
