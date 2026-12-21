// Katlanma ve dönüş karelerini Blender'ın okuyacağı dosyaya yazar: node kareler.mjs <klasör>
import fs from "node:fs";
import { DONUS_KARE, KARE, SURE, durusAt, katAt, yonAt } from "../akis.ts";
import { agKur, katla, yerlestir } from "../kagit.ts";

const klasor = process.argv[2] ?? ".";
const ag = agKur(), kareler = [];
const ekle = (kat, durus) => {
  const p = new Float32Array(ag.nokta * 3);
  katla(ag, kat, p);
  yerlestir(p, ag.nokta, { ...durus, x: 0, y: 0, z: 0 });
  kareler.push(Buffer.from(p.buffer));
};
for (let i = 0; i <= SURE * KARE; i++) ekle(katAt(i / KARE), durusAt(i / KARE));
for (let i = 0; i < DONUS_KARE; i++) ekle(katAt(SURE), yonAt((2 * i) / (DONUS_KARE - 1) - 1));
fs.writeFileSync(`${klasor}/noktalar.f32`, Buffer.concat(kareler));
fs.writeFileSync(`${klasor}/indis.u16`, Buffer.from(ag.indis.buffer));
fs.writeFileSync(`${klasor}/bilgi.json`, JSON.stringify({ nokta: ag.nokta, kare: kareler.length }));
console.log(ag.nokta, "nokta,", kareler.length, "kare");
