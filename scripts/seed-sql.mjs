// supabase/seed.sql dosyasını src/data/seed.ts'ten üretir.
// Kimlikler eski metin kimliklerinden türetilir (md5 → UUID); seed tekrar yüklenince kopya oluşmaz.
// Çalıştırma: node scripts/seed-sql.mjs   (Node 22.18+; TypeScript tipleri kendiliğinden atılır)
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

const { SEED: s } = await import("../src/data/seed.ts");

export const seedUuid = (old) => {
  const h = createHash("md5").update(`proofcv:${old}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
};
const q = (v) => (v === undefined || v === null ? "null" : `'${String(v).replaceAll("'", "''")}'`);
const arr = (a) => `array[${a.map(q).join(", ")}]::text[]`;

const lines = [
  "-- ProofCV örnek verisi. OTOMATİK ÜRETİLDİ: elle düzenleme, `node scripts/seed-sql.mjs` çalıştır.",
  "-- Bütün kurum ve ilanlar örnektir (is_demo = true, adlar “(örnek)”). Sahipleri yoktur; düzenlenemezler.",
  "-- Tekrar yüklemek güvenlidir: var olan satırlar atlanır.",
  "",
  "insert into public.companies (id, name, sector, city, is_demo) values",
  s.companies.map((c) => `  (${q(seedUuid(c.id))}, ${q(c.name)}, ${q(c.sector)}, ${q(c.city)}, true)`).join(",\n"),
  "on conflict (id) do nothing;",
  "",
  "insert into public.jobs (id, company_id, title, sector, city, work_type, work_mode, tasks, requirements, preferred, deadline, status, is_demo, first_published_at, created_at, updated_at) values",
  s.jobs
    .map(
      (j) =>
        `  (${q(seedUuid(j.id))}, ${q(seedUuid(j.companyId))}, ${q(j.title)}, ${q(j.sector)}, ${q(j.city)}, ${q(j.workType)}, ${q(j.workMode)}, ${arr(j.tasks)}, ${arr(j.requirements)}, ${arr(j.preferred)}, ${j.deadline ? q(j.deadline) + "::date" : "null"}, ${q(j.status)}, true, ${q(j.createdAt)}, ${q(j.createdAt)}, ${q(j.updatedAt)})`,
    )
    .join(",\n"),
  "on conflict (id) do nothing;",
  "",
];
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), lines.join("\n"));
console.log(`seed.sql: ${s.companies.length} şirket, ${s.jobs.length} ilan`);
