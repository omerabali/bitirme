// Açılış sahnesinin çizimi: düz WebGL2, ek kütüphane yok.
// Gök ve bulut denizi tam ekran çizilir, üstüne kâğıt (ya da uçak) ve uzaktaki küçük uçaklar gelir.
import { DONUS_KARE, KARE, SATIRLAR, SURE, durusAt, gecis, katAt, yonAt } from "./akis";
import { GOK, KAGIT, KAGIT_NOKTA, TAM_EKRAN } from "./golgeler";
import { agKur, katla, yerlestir } from "./kagit";

export type Kare = {
  /** Film zamanı (sn); SURE'den sonra uçak ana duruştadır */
  t: number;
  /** Hiç durmayan saat: süzülme, bulut ve yıldızlar için */
  saat: number;
  /** Kâğıdın ekrandaki yeri: orta nokta (0…1) ve boy çarpanı */
  yer: { x: number; y: number; olcek: number };
  /** Uçuş yönü: 1 sağ, -1 sol */
  yon: number;
  /** Ek eğim (radyan): fare ve uçuş hareketi */
  egim: { x: number; y: number; z: number };
  /** 0 gece, 1 gün doğumu, 2 sabah */
  gun: number;
  itis: number;
  kayma: [number, number];
  /** Yazının arkasındaki koyulaşma; telefonda yazıyla birlikte yukarı kayar (kaydir: ekran boyu) */
  metin: number;
  kaydir: number;
  /** Dikey ekranda yazının başladığı yer (0…1): ufuk ve güneş hep bunun üstünde kalır */
  yaziUst: number;
  /** Uzaktaki uçakların açılışı (0…1) ve görünürlüğü */
  filo: number;
  filoGorunur: number;
  /** Uzaktaki uçakların etrafında dizildiği nokta (ekran oranı) */
  filoYer: { x: number; y: number };
};

export type Sahne = {
  ciz(k: Kare): void;
  /** Tuvali ekrana uydurur; boyut değiştiyse true (tuval silinmiştir, yeniden çizilmeli) */
  boyutla(): boolean;
  /** Sayfadaki bir noktanın (sayfa oranı) ekrandaki yeri, piksel */
  nokta(u: number, v: number): [number, number];
  kapat(): void;
};

const KAMERA = 10;
const YARIM = Math.tan((16 * Math.PI) / 180);

function renk(ad: string): [number, number, number] {
  const m = getComputedStyle(document.documentElement).getPropertyValue(`--color-${ad}`).trim().match(/[0-9a-f]{2}/gi)!;
  return m.slice(0, 3).map((x) => parseInt(x, 16) / 255) as [number, number, number];
}

function program(gl: WebGL2RenderingContext, nokta: string, parca: string) {
  const p = gl.createProgram()!;
  for (const [tur, kaynak] of [[gl.VERTEX_SHADER, nokta], [gl.FRAGMENT_SHADER, parca]] as const) {
    const s = gl.createShader(tur)!;
    gl.shaderSource(s, kaynak);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "nokta");
  gl.bindAttribLocation(p, 1, "doku");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join("\n"));
  }
  const u: Record<string, WebGLUniformLocation | null> = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const ad = gl.getActiveUniform(p, i)!.name.replace("[0]", "");
    u[ad] = gl.getUniformLocation(p, ad);
  }
  return { p, u };
}

async function resim(url: string) {
  const y = await fetch(url);
  if (!y.ok) throw new Error(url);
  const veri = await y.blob();
  // Eski Safari sürümleri ayar nesnesini tanımaz
  return createImageBitmap(veri, { premultiplyAlpha: "none", colorSpaceConversion: "none" }).catch(() => createImageBitmap(veri));
}

/** Uzaktaki uçaklar: aynı CV'den, her biri başka satırı işaretli sürümler. x/y ana uçağa göre ekran oranı, z derinlik. */
const FILO = [
  { x: -0.15, y: -0.2, z: -34, cikis: 0, serit: [0.05, 0.285, 0.81, 0.845], hiz: 1 },
  { x: 0.165, y: -0.245, z: -48, cikis: 0.22, serit: [0.4, 0.91, 0.83, 0.86], hiz: 0.8 },
  { x: -0.045, y: -0.31, z: -74, cikis: 0.4, serit: [0.4, 0.83, 0.735, 0.765], hiz: 1.2 },
  { x: 0.205, y: -0.06, z: -98, cikis: 0.55, serit: [0.05, 0.27, 0.86, 0.9], hiz: 0.9 },
];

export async function sahneKur(tuval: HTMLCanvasElement, dosya: { bulut: string; cv: string; isik: string }): Promise<Sahne> {
  const gl = tuval.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("webgl2 yok");
  const [bulut, cv, isik] = await Promise.all([resim(dosya.bulut), resim(dosya.cv), resim(dosya.isik)]);

  const gok = program(gl, TAM_EKRAN, GOK), kagit = program(gl, KAGIT_NOKTA, KAGIT);
  const doku = (birim: number, r: ImageBitmap, ic: number, dis: number, mip: boolean) => {
    gl.activeTexture(gl.TEXTURE0 + birim);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, ic, dis, gl.UNSIGNED_BYTE, r);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) {
      gl.generateMipmap(gl.TEXTURE_2D);
      const e = gl.getExtension("EXT_texture_filter_anisotropic");
      if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }
    r.close();
  };
  doku(0, bulut, gl.R8, gl.RED, false);
  doku(1, cv, gl.RGBA8, gl.RGBA, true);
  doku(2, isik, gl.R8, gl.RED, false);

  const ag = agKur();
  const uv = gl.createBuffer(), indis = gl.createBuffer();
  const agBagla = (veri: Float32Array, kullanim: number) => {
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, veri, kullanim);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, uv);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indis);
    return { vao, vbo };
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, uv);
  gl.bufferData(gl.ARRAY_BUFFER, ag.uv, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indis);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ag.indis, gl.STATIC_DRAW);

  const noktalar = new Float32Array(ag.nokta * 3);
  const ucak = new Float32Array(ag.nokta * 3); // katlanması bitmiş uçak, döndürülmemiş
  katla(ag, katAt(SURE), ucak);
  const sabit = ucak.slice();
  yerlestir(sabit, ag.nokta, durusAt(SURE));
  const ana = agBagla(noktalar, gl.DYNAMIC_DRAW), filo = agBagla(sabit, gl.STATIC_DRAW);
  const SON = SURE * KARE;

  const C = { murekkep: renk("murekkep"), petrol: renk("petrol"), acik: renk("petrol-cizgi"), kagit: renk("kagit"), fosfor: renk("fosfor") };
  const kamera = new Float32Array(16), nesne = new Float32Array(16);
  let en = 1, boy = 1, oran = 1;

  function boyutla() {
    const r = tuval.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, r.width < 700 ? 2 : 1.6);
    const yeniEn = Math.max(1, Math.round(r.width * dpr)), yeniBoy = Math.max(1, Math.round(r.height * dpr));
    if (yeniEn === en && yeniBoy === boy) return false;
    en = tuval.width = yeniEn;
    boy = tuval.height = yeniBoy;
    oran = en / boy;
    const f = 1 / YARIM, yakin = 1, uzak = 160;
    kamera.fill(0);
    kamera[0] = f / oran;
    kamera[5] = f;
    kamera[10] = (uzak + yakin) / (yakin - uzak);
    kamera[11] = -1;
    // görünüm: kamera z = 10'da
    kamera[14] = kamera[10] * -KAMERA + (2 * uzak * yakin) / (yakin - uzak);
    kamera[15] = KAMERA;
    return true;
  }

  function matris(x: number, y: number, z: number, olcek: number, e: { x: number; y: number; z: number }) {
    const cx = Math.cos(e.x), sx = Math.sin(e.x), cy = Math.cos(e.y), sy = Math.sin(e.y), cz = Math.cos(e.z), sz = Math.sin(e.z);
    nesne.set([
      olcek * (cy * cz), olcek * (cx * sz + sx * sy * cz), olcek * (sx * sz - cx * sy * cz), 0,
      olcek * (-cy * sz), olcek * (cx * cz - sx * sy * sz), olcek * (sx * cz + cx * sy * sz), 0,
      olcek * sy, olcek * (-sx * cy), olcek * (cx * cy), 0,
      x, y, z, 1,
    ]);
  }

  const kopya = new Float32Array(3);
  let sonT = -1, sonYon = 9;
  boyutla();

  return {
    boyutla,
    ciz(k) {
      if (gl.isContextLost()) return;
      const dikey = oran < 0.9;
      gl.viewport(0, 0, en, boy);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.CULL_FACE);
      gl.useProgram(gok.p);
      const u = gok.u;
      // Sahne 16:9 tasarlandı; güneş geniş ekranda sağda, telefonda ortanın biraz sağında kalır.
      const genis = Math.max(1, oran / (16 / 9)), ufuk = dikey ? k.yaziUst - 0.06 : 0.62;
      const ky = (dikey ? 0.86 : 1) / genis, kx = (ky * oran) / (16 / 9);
      gl.uniform4f(u.kadraj, kx, dikey ? 0.74 - 0.06 * kx : 0.5, ky, dikey ? 0.62 - (ufuk - 0.5) * ky : 0.62 - 0.12 * ky);
      const gx = 0.735, gy = 0.67 - 0.1 * Math.min(1, k.gun) - 0.2 * Math.max(0, k.gun - 1);
      gl.uniform2f(u.gunes, gx, gy);
      gl.uniform2f(u.boyut, en, boy);
      gl.uniform1f(u.saat, k.saat);
      gl.uniform1f(u.gun, k.gun);
      gl.uniform1f(u.itis, k.itis);
      gl.uniform2f(u.kayma, k.kayma[0], k.kayma[1]);
      gl.uniform1f(u.metin, k.metin);
      gl.uniform1f(u.kaydir, k.kaydir);
      gl.uniform1f(u.yaziUst, k.yaziUst);
      gl.uniform1f(u.dikey, dikey ? 1 : 0);
      gl.uniform1i(u.bulut, 0);
      for (const ad of ["murekkep", "petrol", "acik", "kagit"] as const) gl.uniform3fv(u[ad], C[ad]);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // --- kâğıt
      const dogus = Math.min(1, k.gun), H = 2 * KAMERA * YARIM, W = H * oran;
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(kagit.p);
      const v = kagit.u;
      gl.uniformMatrix4fv(v.kamera, false, kamera);
      gl.uniform1i(v.cv, 1);
      gl.uniform1i(v.isik, 2);
      gl.uniform3fv(v.fosfor, C.fosfor);
      const sabah = Math.max(0, k.gun - 1);
      gl.uniform3f(v.ortamRengi, 1.12 + 0.24 * dogus, 1.25 + 0.19 * dogus, 1.33 + 0.17 * dogus);
      gl.uniform3f(v.gunesRengi, (2.5 - 0.5 * sabah) * dogus, (2.1 - 0.15 * sabah) * dogus, (1.6 + 0.24 * sabah) * dogus);
      gl.uniform3f(v.sisRengi, 0.62, 0.77, 0.83);

      // uzaktakiler (önce onlar: ana uçak hep önde)
      if (k.filo > 0.001 && k.filoGorunur > 0.004) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1f(v.gorunur, k.filoGorunur);
        gl.bindVertexArray(filo.vao);
        gl.uniform3f(v.kare, SON, SON, 0);
        gl.uniform1f(v.iz, 0);
        gl.uniform1f(v.kapali, 1);
        gl.uniform1f(v.dolu, 1);
        for (const [i, f] of FILO.entries()) {
          const c = gecis(f.cikis, f.cikis + 0.55, k.filo * 1.15);
          if (c <= 0) continue;
          const z = f.z * c - 2 * (1 - c), uzak = (KAMERA - z) / KAMERA, s = k.saat * f.hiz;
          const px = (k.filoYer.x - 0.5 + f.x * c * (dikey ? 1.7 : 1)) * W, py = (0.5 - k.filoYer.y - f.y * c * (dikey ? 0.55 : 1)) * H;
          matris((px + Math.sin(s * 0.5 + i) * 0.05) * uzak, (py + Math.sin(s * 0.8 + i * 2) * 0.035) * uzak, z, k.yer.olcek * (0.3 + 0.7 * c) * 1.25, {
            x: Math.sin(s * 0.7 + i) * 0.07 + 0.08,
            y: Math.sin(s * 0.45 + i * 1.7) * 0.16 + (i % 2 ? -0.14 : 0.2),
            z: Math.sin(s * 0.6 + i) * 0.1,
          });
          gl.uniformMatrix4fv(v.nesne, false, nesne);
          gl.uniform4fv(v.serit, [...f.serit, 0, 0, 0, 0]);
          gl.uniform1f(v.sis, Math.min(0.55, -z * 0.0062));
          gl.drawElements(gl.TRIANGLES, ag.indis.length, gl.UNSIGNED_SHORT, 0);
        }
        gl.disable(gl.BLEND);
        gl.clear(gl.DEPTH_BUFFER_BIT); // ana uçak her zaman önde
      }

      // ana kâğıt
      const film = Math.min(SURE, Math.max(0, k.t)), donuyor = film >= SURE && k.yon < 0.999;
      const d = donuyor ? yonAt(k.yon) : durusAt(k.t);
      if (sonT !== film || sonYon !== k.yon || film < SURE) {
        if (film >= SURE) noktalar.set(ucak);
        else katla(ag, katAt(film), noktalar);
        yerlestir(noktalar, ag.nokta, { ...d, x: 0, y: 0, z: 0 });
        gl.bindBuffer(gl.ARRAY_BUFFER, ana.vbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, noktalar);
        sonT = film;
        sonYon = k.yon;
      }
      gl.bindVertexArray(ana.vao);
      if (donuyor) {
        const f = ((k.yon + 1) / 2) * (DONUS_KARE - 1), a = Math.min(DONUS_KARE - 2, Math.floor(f));
        gl.uniform3f(v.kare, SON + 1 + a, SON + 2 + a, f - a);
      } else {
        const f = film * KARE, a = Math.min(SON - 1, Math.floor(f));
        gl.uniform3f(v.kare, a, a + 1, f - a);
      }
      const o = k.yer.olcek;
      matris((k.yer.x - 0.5) * W + d.x * o, (0.5 - k.yer.y) * H + d.y * o, d.z * o, o, k.egim);
      gl.uniformMatrix4fv(v.nesne, false, nesne);
      gl.uniform4fv(v.serit, SATIRLAR.flat());
      gl.uniform1f(v.dolu, gecis(1.02, 1.72, film));
      gl.uniform1f(v.iz, gecis(2.2, 3.2, film));
      gl.uniform1f(v.kapali, gecis(3.3, 3.8, film));
      gl.uniform1f(v.sis, 0);
      gl.uniform1f(v.gorunur, 1);
      gl.drawElements(gl.TRIANGLES, ag.indis.length, gl.UNSIGNED_SHORT, 0);
    },
    nokta(u, v) {
      // En yakın ağ noktası yeterli: etiket kâğıtla birlikte gezinir
      let en2 = 1e9, i = 0;
      for (let j = 0; j < ag.nokta; j++) {
        const m = (ag.uv[j * 2] - u) ** 2 + ((ag.uv[j * 2 + 1] - v) * 1.41) ** 2;
        if (m < en2) { en2 = m; i = j; }
      }
      const [x, y, z] = [noktalar[i * 3], noktalar[i * 3 + 1], noktalar[i * 3 + 2]];
      for (let r = 0; r < 3; r++) kopya[r] = nesne[r] * x + nesne[r + 4] * y + nesne[r + 8] * z + nesne[r + 12];
      const w = KAMERA - kopya[2];
      return [((kamera[0] * kopya[0]) / w * 0.5 + 0.5) * tuval.clientWidth, (0.5 - (kamera[5] * kopya[1]) / w * 0.5) * tuval.clientHeight];
    },
    kapat() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
