// Yetki senaryoları Y1–Y20 (docs/06 bölüm 7.2).
// Gerçek bir Supabase projesine (ortak geliştirme) karşı çalışır; her çalıştırmada yeni example.com hesapları açar.
// Çalıştırma: npm run test:yetki   (.env.local içindeki NEXT_PUBLIC_SUPABASE_URL ve _PUBLISHABLE_KEY kullanılır)
// Not: Projede "Confirm email" kapalı olmalı (V-07), yoksa test hesapları giriş yapamaz.
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import type { Database } from "../../src/lib/database.types";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const run = randomUUID().slice(0, 8);
const PASSWORD = "Deneme1234";

async function account(role: "aday" | "isveren", name: string) {
  const db = createClient<Database>(URL!, KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const email = `${name}-${run}@example.com`;
  const { data, error } = await db.auth.signUp({
    email,
    password: PASSWORD,
    options: { data: { role, full_name: `${name} (örnek)` } },
  });
  if (error) throw error;
  if (!data.session) throw new Error("Oturum açılmadı: projede e-posta doğrulaması kapalı olmalı (V-07).");
  return { db, id: data.user!.id, email };
}

const CV = (name: string, extra = "") => ({
  personal: { fullName: name, email: "aday@example.com", city: "Ankara" },
  summary: `Ebelik öğrencisi ${extra}`.trim(),
  experience: [],
  education: [{ id: "edu-1", school: "Örnek Üniversitesi (örnek)", department: "Ebelik" }],
  skills: ["Vital bulgu takibi"],
  certificates: [],
});

describe.skipIf(!URL || !KEY)("Yetki senaryoları", () => {
  let aday1: Awaited<ReturnType<typeof account>>;
  let aday2: Awaited<ReturnType<typeof account>>;
  let isveren: Awaited<ReturnType<typeof account>>;
  let isveren2: Awaited<ReturnType<typeof account>>;
  let companyId = "";
  let company2Id = "";
  let jobId = "";
  let version1 = "";
  let applicationId = "";

  beforeAll(async () => {
    [aday1, aday2, isveren, isveren2] = await Promise.all([
      account("aday", "aday1"),
      account("aday", "aday2"),
      account("isveren", "isveren1"),
      account("isveren", "isveren2"),
    ]);
  }, 30_000);

  it("Y1 · kayıt: aday → profil + aday profili; işveren → yalnızca profil", async () => {
    const p = await aday1.db.from("profiles").select("role, full_name").eq("id", aday1.id).single();
    expect(p.data?.role).toBe("aday");
    const cp = await aday1.db.from("candidate_profiles").select("user_id").eq("user_id", aday1.id);
    expect(cp.data).toHaveLength(1);
    const e = await isveren.db.from("profiles").select("role").eq("id", isveren.id).single();
    expect(e.data?.role).toBe("isveren");
    const ecp = await isveren.db.from("candidate_profiles").select("user_id");
    expect(ecp.data).toHaveLength(0);
  });

  it("Y2 · işveren ikinci şirket açamaz", async () => {
    const c = await isveren.db
      .from("companies")
      .insert({ owner_id: isveren.id, name: `Test Kurumu ${run} (örnek)`, sector: "Sağlık", city: "Ankara" })
      .select("id")
      .single();
    expect(c.error).toBeNull();
    companyId = c.data!.id;
    const second = await isveren.db
      .from("companies")
      .insert({ owner_id: isveren.id, name: "İkinci Kurum (örnek)", sector: "Sağlık", city: "Ankara" });
    expect(second.error).not.toBeNull();
    const c2 = await isveren2.db
      .from("companies")
      .insert({ owner_id: isveren2.id, name: `Başka Kurum ${run} (örnek)`, sector: "Yazılım", city: "İzmir" })
      .select("id")
      .single();
    company2Id = c2.data!.id;
  });

  it("Y3 · işveren başka şirkete ilan ekleyemez", async () => {
    const r = await isveren.db.from("jobs").insert({
      company_id: company2Id, title: "Sahte ilan", sector: "Yazılım", city: "İzmir", work_type: "staj", work_mode: "yerinde",
    });
    expect(r.error).not.toBeNull();
  });

  it("Y4 · görevsiz veya şartsız ilan yayımlanamaz; taslak kaydedilir", async () => {
    const bad = await isveren.db.from("jobs").insert({
      company_id: companyId, title: "Ebelik Stajı", sector: "Sağlık", city: "Ankara", work_type: "staj", work_mode: "yerinde",
      tasks: [], requirements: ["Ebelik öğrencisi olmak"], status: "yayinda",
    });
    expect(bad.error).not.toBeNull();
    const draft = await isveren.db
      .from("jobs")
      .insert({
        company_id: companyId, title: `Ebelik Stajı ${run}`, sector: "Sağlık", city: "Ankara", work_type: "staj", work_mode: "yerinde",
        tasks: ["Doğumhanede hasta kabulüne destek", "Vital bulgu takibi"], requirements: ["Ebelik bölümü öğrencisi olmak"],
        status: "taslak", request_id: randomUUID(),
      })
      .select("id, status")
      .single();
    expect(draft.error).toBeNull();
    jobId = draft.data!.id;
    // Aday taslağı göremez
    const seen = await aday1.db.from("jobs").select("id").eq("id", jobId);
    expect(seen.data).toHaveLength(0);
    const pub = await isveren.db.from("jobs").update({ status: "yayinda" }).eq("id", jobId).select("first_published_at").single();
    expect(pub.error).toBeNull();
    expect(pub.data?.first_published_at).toBeTruthy();
  });

  it("Y5 · ilan silinemez, rol değiştirilemez, örnek ilan düzenlenemez", async () => {
    const del = await isveren.db.from("jobs").delete().eq("id", jobId).select("id");
    expect(del.error ?? del.data?.length === 0).toBeTruthy();
    const role = await aday1.db.from("profiles").update({ role: "isveren" } as never).eq("id", aday1.id);
    expect(role.error).not.toBeNull();
    const demo = await isveren.db.from("jobs").update({ title: "Ele geçirildi" }).eq("is_demo", true).select("id");
    expect(demo.data ?? []).toHaveLength(0);
  });

  it("Y6 · aday yalnızca yayındaki ilanları görür", async () => {
    const r = await aday1.db.from("jobs").select("status");
    expect(r.data!.length).toBeGreaterThan(0);
    expect(r.data!.every((j) => j.status === "yayinda")).toBe(true);
  });

  it("Y7 · aday şirket açamaz", async () => {
    const r = await aday1.db.from("companies").insert({ owner_id: aday1.id, name: "Aday Şirketi", sector: "Sağlık", city: "Ankara" });
    expect(r.error).not.toBeNull();
  });

  it("Y8 · aynı istek kimliğiyle iki eşleştirme 1 hak düşer", async () => {
    await aday1.db.rpc("choose_plan", { p_plan: "ucretsiz" });
    const id = randomUUID();
    const args = { p_request_id: id, p_cv_version_id: null as unknown as string, p_preferences: {}, p_results: [] };
    const [a, b] = await Promise.all([aday1.db.rpc("record_match_run", args), aday1.db.rpc("record_match_run", args)]);
    expect(a.error).toBeNull();
    expect(b.error).toBeNull();
    expect(a.data?.id).toBe(b.data?.id);
    const u = await aday1.db.rpc("remaining_usage");
    expect(u.data?.find((x) => x.feature === "eslestirme")?.remaining).toBe(2);
  });

  it("Y9 · ücretsiz planda 4. eşleştirme “hak bitti”", async () => {
    for (let i = 0; i < 2; i++) {
      const r = await aday1.db.rpc("record_match_run", { p_request_id: randomUUID(), p_cv_version_id: null as unknown as string, p_preferences: {}, p_results: [] });
      expect(r.error).toBeNull();
    }
    const r = await aday1.db.rpc("record_match_run", { p_request_id: randomUUID(), p_cv_version_id: null as unknown as string, p_preferences: {}, p_results: [] });
    expect(r.error?.message).toContain("KOTA_BITTI");
  });

  it("Y10 · dönem ortası Pro'ya geçiş: dönem aynı, limit 15, kullanılan korunur", async () => {
    const before = await aday1.db.rpc("remaining_usage");
    const end = before.data![0].period_end;
    const r = await aday1.db.rpc("choose_plan", { p_plan: "pro" });
    expect(r.error).toBeNull();
    const after = await aday1.db.rpc("remaining_usage");
    const m = after.data!.find((x) => x.feature === "eslestirme")!;
    expect(m.period_end).toBe(end);
    expect(m.monthly_limit).toBe(15);
    expect(m.used).toBe(3);
    // Geri düşürme dönem sonunda uygulanır
    const down = await aday1.db.rpc("choose_plan", { p_plan: "ucretsiz" });
    expect(down.data?.plan).toBe("pro");
    expect(down.data?.next_plan).toBe("ucretsiz");
  });

  it("Y11 · kullanım kaydı ve dönem doğrudan değiştirilemez", async () => {
    const del = await aday1.db.from("usage_events").delete().eq("owner_id", aday1.id).select("id");
    expect(del.error).not.toBeNull();
    const ins = await aday1.db.from("usage_periods").insert({ owner_id: aday1.id, plan: "pro", starts_at: new Date().toISOString(), ends_at: new Date(Date.now() + 9e9).toISOString(), source: "demo" });
    expect(ins.error).not.toBeNull();
  });

  it("Y12 · CV iki kez kaydedilir → sürüm 1 ve 2; sürüm değiştirilemez; aynı istek yeni sürüm açmaz", async () => {
    const req = randomUUID();
    const v1 = await aday1.db.rpc("save_cv_version", { p_content: CV("Aday Bir (örnek)"), p_request_id: req });
    expect(v1.error).toBeNull();
    expect(v1.data?.version_no).toBe(1);
    const again = await aday1.db.rpc("save_cv_version", { p_content: CV("Aday Bir (örnek)"), p_request_id: req });
    expect(again.data?.id).toBe(v1.data?.id);
    const v2 = await aday1.db.rpc("save_cv_version", { p_content: CV("Aday Bir (örnek)", "güncel"), p_request_id: randomUUID() });
    expect(v2.data?.version_no).toBe(2);
    version1 = v1.data!.id;
    const upd = await aday1.db.from("cv_versions").update({ content: {} } as never).eq("id", version1).select("id");
    expect(upd.error).not.toBeNull();
    const bad = await aday1.db.rpc("save_cv_version", { p_content: { personal: { fullName: "", email: "" } }, p_request_id: randomUUID() });
    expect(bad.error?.message).toContain("GECERSIZ_CV");
  });

  it("Y13 · başvuru: başvuru + takip “Başvuruldu” + sürüm kilidi", async () => {
    const r = await aday1.db.rpc("apply_to_job", { p_job_id: jobId, p_cv_version_id: version1, p_request_id: randomUUID(), p_cover_letter: "Merhaba" });
    expect(r.error).toBeNull();
    applicationId = r.data!.id;
    const t = await aday1.db.from("tracking").select("status, cv_version_id, application_id").eq("job_id", jobId).single();
    expect(t.data).toMatchObject({ status: "basvuruldu", cv_version_id: version1, application_id: applicationId });
  });

  it("Y14 · ikinci başvuru, gönderilen sürümü değiştirme ve başvurulu takibi silme reddedilir", async () => {
    const again = await aday1.db.rpc("apply_to_job", { p_job_id: jobId, p_cv_version_id: version1, p_request_id: randomUUID() });
    expect(again.error?.message).toContain("ZATEN_BASVURDUN");
    const change = await aday1.db.from("applications").update({ cv_version_id: version1 } as never).eq("id", applicationId);
    expect(change.error).not.toBeNull();
    const status = await aday1.db.from("tracking").update({ status: "sonuclandi" }).eq("job_id", jobId);
    expect(status.error?.message).toContain("BASVURU_DURUMU_ISVERENDE");
    const del = await aday1.db.from("tracking").delete().eq("job_id", jobId).select("id");
    expect(del.data ?? []).toHaveLength(0);
    const t = await aday1.db.from("tracking").select("id").eq("job_id", jobId);
    expect(t.data).toHaveLength(1);
  });

  it("Y15 · başkasının klasörüne dosya yüklenemez; kendi klasöründen okunabilir", async () => {
    const pdf = new Blob([Buffer.from("%PDF-1.4\n%örnek\n")], { type: "application/pdf" });
    const own = await aday1.db.storage.from("cv-files").upload(`${aday1.id}/${randomUUID()}.pdf`, pdf, { contentType: "application/pdf" });
    expect(own.error).toBeNull();
    const other = await aday2.db.storage.from("cv-files").upload(`${aday1.id}/${randomUUID()}.pdf`, pdf, { contentType: "application/pdf" });
    expect(other.error).not.toBeNull();
    const read = await aday2.db.storage.from("cv-files").download(own.data!.path);
    expect(read.error).not.toBeNull();
    const meta = await aday2.db.from("cv_files").insert({ owner_id: aday2.id, storage_path: `${aday1.id}/x.pdf`, file_name: "x.pdf", size_bytes: 10, mime_type: "application/pdf" });
    expect(meta.error).not.toBeNull();
  });

  it("Y16 · ikinci aday birincinin hiçbir verisini göremez", async () => {
    for (const t of ["profiles", "candidate_profiles", "cvs", "cv_versions", "cv_files", "applications", "tracking", "usage_periods", "usage_events", "match_runs"] as const) {
      const r = await aday2.db.from(t).select("*");
      const rows = (r.data ?? []) as Record<string, unknown>[];
      const foreign = rows.filter((x) => [x.id, x.user_id, x.owner_id, x.candidate_id].includes(aday1.id));
      expect(foreign, t).toHaveLength(0);
    }
  });

  it("Y17 · ikinci aday başkasının sürümüyle başvuramaz", async () => {
    const r = await aday2.db.rpc("apply_to_job", { p_job_id: jobId, p_cv_version_id: version1, p_request_id: randomUUID() });
    expect(r.error?.message).toContain("SURUM_BULUNAMADI");
  });

  it("Y18 · işveren başvuruyu, aday adını ve yalnızca gönderilen sürümü görür; not adaya görünmez", async () => {
    const a = await isveren.db.from("applications").select("id, cv_version_id, candidate_id").eq("job_id", jobId);
    expect(a.data).toHaveLength(1);
    const name = await isveren.db.from("profiles").select("full_name").eq("id", aday1.id).single();
    expect(name.data?.full_name).toContain("aday1");
    const versions = await isveren.db.from("cv_versions").select("id, version_no");
    expect(versions.data).toEqual([{ id: version1, version_no: 1 }]);
    const note = await isveren.db.from("application_notes").insert({ application_id: applicationId, note: "Güçlü aday" });
    expect(note.error).toBeNull();
    const seen = await aday1.db.from("application_notes").select("note");
    expect(seen.data).toHaveLength(0);
    // Başka işveren hiçbirini göremez
    const other = await isveren2.db.from("applications").select("id");
    expect(other.data).toHaveLength(0);
    const otherV = await isveren2.db.from("cv_versions").select("id");
    expect(otherV.data).toHaveLength(0);
  });

  it("Y19 · işveren aşamayı Mülakat yapar → adayın takibi Mülakat + tarih", async () => {
    const at = new Date(Date.now() + 3 * 864e5).toISOString();
    const r = await isveren.db.from("applications").update({ stage: "mulakat", interview_at: at }).eq("id", applicationId).select("stage").single();
    expect(r.error).toBeNull();
    const t = await aday1.db.from("tracking").select("status, interview_at").eq("job_id", jobId).single();
    expect(t.data?.status).toBe("mulakat");
    expect(new Date(t.data!.interview_at!).toISOString()).toBe(at);
  });

  it("Y20 · işveren gönderilen sürümü değiştiremez, plan seçemez; başvurulu ilan taslağa dönmez", async () => {
    const r = await isveren.db.from("applications").update({ cv_version_id: version1 } as never).eq("id", applicationId);
    expect(r.error).not.toBeNull();
    const plan = await isveren.db.rpc("choose_plan", { p_plan: "pro" });
    expect(plan.error?.message).toContain("YETKI_YOK");
    const draft = await isveren.db.from("jobs").update({ status: "taslak" }).eq("id", jobId);
    expect(draft.error?.message).toContain("BASVURULU_ILAN_TASLAK_OLAMAZ");
  });

  it("U9 · ilan kapanınca aday listesinden çıkar; başvuru ve takip durur, aday ilanı “kapalı” görür", async () => {
    const r = await isveren.db.from("jobs").update({ status: "kapali" }).eq("id", jobId);
    expect(r.error).toBeNull();
    const list = await aday2.db.from("jobs").select("id").eq("id", jobId);
    expect(list.data).toHaveLength(0);
    const mine = await aday1.db.from("jobs").select("status").eq("id", jobId).single();
    expect(mine.data?.status).toBe("kapali");
    const t = await aday1.db.from("tracking").select("status").eq("job_id", jobId).single();
    expect(t.data?.status).toBe("mulakat");
  });
});
