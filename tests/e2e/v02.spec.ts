// v0.2 kabul senaryoları U1–U12 (docs/04 bölüm 3) — üç ayrı tarayıcı oturumu: işveren, aday 1, aday 2.
import { expect, test, type Browser, type Page } from "@playwright/test";

const run = Date.now().toString(36);
const PASSWORD = "Deneme1234";
const JOB_TITLE = `Ebelik Stajı Doğumhane ${run}`;

async function signUp(browser: Browser, role: "aday" | "isveren", name: string) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(role === "isveren" ? "/kayit?rol=isveren" : "/kayit");
  await page.getByLabel(role === "isveren" ? "Yetkili ad soyad" : "Ad soyad").fill(`${name} (örnek)`);
  await page.getByLabel("E-posta").fill(`${name.toLowerCase().replace(/\s+/g, "")}-${run}@example.com`);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.getByRole("button", { name: role === "isveren" ? "İşveren hesabı oluştur" : "Hesabı oluştur ve devam et" }).click();
  await page.waitForURL(role === "isveren" ? "**/isveren/sirket" : "**/baslangic");
  return { page, errors, email: `${name.toLowerCase().replace(/\s+/g, "")}-${run}@example.com` };
}

async function onboard(page: Page) {
  await page.getByRole("radio", { name: /Evet, aktif başvuruyorum/ }).click();
  await page.getByRole("button", { name: "Ebe", exact: true }).click();
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("checkbox", { name: /^Staj/ }).click();
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("button", { name: "Ankara", exact: true }).click();
  await page.getByRole("button", { name: "Devam et" }).click();
  await expect(page.getByText("İlanlara senin için baktık")).toBeVisible();
  await page.getByRole("button", { name: "Devam et" }).click();
  await page.getByRole("checkbox", { name: /Bana uyan ilanları bulmak/ }).click();
  await page.getByRole("button", { name: "Bitir" }).click();
  await page.waitForURL("**/plan");
  await page.getByRole("button", { name: "Ücretsiz devam et" }).click();
  await page.waitForURL("**/aday");
}

async function noOverflow(page: Page, path: string) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `${path} 390 px'te yatay taşma`).toBeLessThanOrEqual(1);
  await page.setViewportSize({ width: 1280, height: 900 });
}

test("v0.2 · U1–U12 uçtan uca", async ({ browser }) => {
  // U1 · İşveren: kayıt → şirket → ilan → yayımla
  const emp = await signUp(browser, "isveren", "Isveren Bir");
  await emp.page.getByLabel("Şirket / Kurum adı").fill(`Deneme Doğum Merkezi ${run} (örnek)`);
  await emp.page.getByLabel("Sektör").fill("Sağlık");
  await emp.page.getByLabel("Şehir").fill("Ankara");
  await emp.page.getByRole("button", { name: "Kaydet ve panele geç" }).click();
  await emp.page.waitForURL("**/isveren?hosgeldin=1");
  await emp.page.goto("/isveren/ilan/yeni");
  await emp.page.getByRole("button", { name: "Örnek ilanı doldur" }).click();
  await emp.page.getByLabel("Pozisyon adı *").fill(JOB_TITLE);
  await emp.page.getByRole("button", { name: "Görevlere geç" }).click();
  await emp.page.getByRole("button", { name: "Önizlemeye geç" }).click();
  await emp.page.getByRole("button", { name: "Yayımla" }).click();
  await emp.page.waitForURL("**/isveren/ilanlar?kaydedildi=yayinda");
  await expect(emp.page.getByText(JOB_TITLE).first()).toBeVisible();
  await expect(emp.page.getByText("Yayında").first()).toBeVisible();

  // U2 · Aday 1: kayıt → kısa sorular → ücretsiz plan → eşleştirme (3 → 2)
  const a1 = await signUp(browser, "aday", "Aday Bir");
  await onboard(a1.page);
  await expect(a1.page.getByText("3 eşleştirme hakkı")).toBeVisible();
  await a1.page.getByRole("button", { name: "Eşleştirmeyi çalıştır" }).click();
  await expect(a1.page.getByRole("link", { name: JOB_TITLE })).toBeVisible();
  await expect(a1.page.getByText("2 eşleştirme hakkı")).toBeVisible();

  // U3 · Kaydet → çıkış/giriş sonrası duruyor
  const card = a1.page.getByRole("listitem").filter({ has: a1.page.getByRole("link", { name: JOB_TITLE }) });
  await card.getByRole("button", { name: `${JOB_TITLE} ilanını kaydet` }).click();
  await expect(card.getByRole("button", { name: `${JOB_TITLE} kaydını kaldır` })).toBeVisible();
  await a1.page.goto("/aday/ayarlar?sekme=hesap");
  await a1.page.getByRole("button", { name: "Çıkış yap" }).last().click();
  await a1.page.waitForURL((u) => u.pathname === "/");
  await a1.page.goto("/giris");
  await a1.page.getByLabel("E-posta").fill(a1.email);
  await a1.page.locator('input[name="password"]').fill(PASSWORD);
  await a1.page.getByRole("button", { name: "Giriş yap" }).click();
  await a1.page.waitForURL("**/aday");
  await a1.page.goto("/aday/basvurular");
  await expect(a1.page.getByRole("link", { name: JOB_TITLE }).first()).toBeVisible();

  // U4 · CV formu: sürüm 1 → düzenle → sürüm 2
  await a1.page.goto("/aday/cv/duzenle");
  await a1.page.getByLabel("Kısa özet").fill("Ankara’da ebelik stajı arayan 4. sınıf öğrencisiyim.");
  await a1.page.getByRole("button", { name: "Deneyim ekle" }).click();
  await a1.page.getByLabel("Kurum").fill("Doğumhane (örnek)");
  await a1.page.getByLabel("Unvan").fill("Stajyer");
  await a1.page.getByLabel("Deneyim 1, madde 1").fill("Doğumhanede hasta kabul ve kayıt işlemlerine destek oldum");
  await a1.page.getByRole("button", { name: "Eğitim ekle" }).click();
  await a1.page.getByLabel("Okul").fill("Örnek Üniversitesi (örnek)");
  await a1.page.getByLabel("Bölüm").fill("Ebelik");
  await a1.page.getByLabel("Yeni beceri").fill("Temel yaşam desteği, Vital bulgu takibi");
  await a1.page.getByLabel("Yeni beceri").press("Enter");
  await a1.page.getByRole("button", { name: "Kaydet · yeni sürüm" }).click();
  await a1.page.waitForURL("**/aday/cv?surum=**");
  await expect(a1.page.getByText("Kaydedildi · Ana CV sürüm 1.")).toBeVisible();
  await a1.page.getByRole("link", { name: "Düzenle" }).click();
  await a1.page.getByLabel("Kısa özet").fill("Ankara’da ebelik stajı arayan 4. sınıf öğrencisiyim; doğumhane stajım var.");
  await a1.page.getByRole("button", { name: "Kaydet · yeni sürüm" }).click();
  await expect(a1.page.getByText("Kaydedildi · Ana CV sürüm 2.")).toBeVisible();
  await a1.page.getByRole("link", { name: "Sürüm 1" }).click();
  await expect(a1.page.getByText("Eski sürüm · değiştirilemez")).toBeVisible();
  await expect(a1.page.getByRole("region", { name: "CV önizlemesi" })).toContainText("Ankara’da ebelik stajı arayan 4. sınıf öğrencisiyim.");
  await expect(a1.page.getByRole("region", { name: "CV önizlemesi" })).not.toContainText("doğumhane stajım var");

  // U10 · PDF yükle, listele, sil (PDF olmayan dosya reddedilir)
  await a1.page.locator('input[type="file"]').setInputFiles({ name: "notlar.pdf", mimeType: "application/pdf", buffer: Buffer.from("Bu bir PDF değil") });
  await expect(a1.page.getByText("Yalnızca PDF yükleyebilirsin.")).toBeVisible();
  await a1.page.locator('input[type="file"]').setInputFiles({ name: "cv-ornek.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n% ProofCV örnek\n") });
  await expect(a1.page.getByText("cv-ornek.pdf yüklendi.")).toBeVisible();
  await expect(a1.page.getByText("cv-ornek.pdf", { exact: true })).toBeVisible();

  // U5 · İlana özel CV elle; ana CV etkilenmez
  await a1.page.goto("/aday/ilanlar");
  await a1.page.getByRole("link", { name: JOB_TITLE }).first().click();
  await a1.page.waitForURL("**/aday/ilan/**");
  const jobUrl = a1.page.url();
  await a1.page.getByRole("button", { name: "Başvuru hazırla" }).click();
  await a1.page.getByRole("link", { name: "İlana özel CV’yi elle hazırla" }).click();
  await a1.page.getByLabel("Kısa özet").fill("Doğumhane stajı için: hasta kabulü ve vital bulgu takibi deneyimim var.");
  await a1.page.getByRole("button", { name: "Kaydet · yeni sürüm" }).click();
  await expect(a1.page.getByText(/Kaydedildi · .*CV sürüm 1\./)).toBeVisible();
  await a1.page.goto("/aday/basvurular");
  await expect(a1.page.getByRole("combobox", { name: `${JOB_TITLE} takip durumu` })).toHaveValue("hazirlaniyor");

  // U6 · Başvur → ana CV sürüm 1
  await a1.page.goto(jobUrl);
  await a1.page.getByRole("button", { name: "Başvur", exact: true }).click();
  const dialog = a1.page.getByRole("dialog");
  await expect(dialog.getByText("Bu ilan için hazırlandı")).toBeVisible();
  const mainGroup = dialog.locator("div.rounded-xl").filter({ hasText: "Ana CV" });
  await mainGroup.getByRole("radio").last().check();
  await dialog.getByLabel("Ön yazı (isteğe bağlı)").fill("Merhaba, doğumhane stajınıza başvurmak istiyorum.");
  await dialog.getByRole("button", { name: "Başvuruyu gönder" }).click();
  await expect(dialog.getByText("Başvurun gönderildi")).toBeVisible();
  await expect(dialog.getByText("Ana CV sürüm 1")).toBeVisible();

  // U6–U7 · İşveren başvuruyu ve sürüm 1'i görür; Mülakat + tarih + not
  await emp.page.goto("/isveren/basvurular");
  await emp.page.getByRole("link", { name: /Aday Bir \(örnek\)/ }).click();
  await expect(emp.page.getByText("Gönderilen sürüm · Ana CV sürüm 1")).toBeVisible();
  await expect(emp.page.getByRole("region", { name: "CV önizlemesi" })).not.toContainText("doğumhane stajım var");
  await expect(emp.page.getByText("Merhaba, doğumhane stajınıza")).toBeVisible();
  await emp.page.getByRole("button", { name: "Mülakat", exact: true }).click();
  await expect(emp.page.getByText("Aşama “Mülakat” yapıldı")).toBeVisible();
  await emp.page.getByLabel("Mülakat tarihi ve saati").fill("2027-01-05T10:30");
  await emp.page.getByRole("button", { name: "Tarihi kaydet" }).click();
  await expect(emp.page.getByText("Mülakat zamanı kaydedildi")).toBeVisible();
  await emp.page.getByLabel("İşveren notu").fill("Gizli not: güçlü aday");
  await emp.page.getByRole("button", { name: "Notu kaydet" }).click();
  await expect(emp.page.getByText("Not kaydedildi.")).toBeVisible();
  await emp.page.reload();
  await expect(emp.page.getByRole("button", { name: "Mülakat", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(emp.page.getByLabel("İşveren notu")).toHaveValue("Gizli not: güçlü aday");

  // U7 · Adayın takibi "Mülakat"; not adaya görünmüyor
  await a1.page.goto("/aday/basvurular");
  await expect(a1.page.getByText("Mülakat", { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(a1.page.getByText(/Mülakat 5 Oca/).filter({ visible: true }).first()).toBeVisible();
  await expect(a1.page.locator("body")).not.toContainText("Gizli not");

  // U8 · Aday sürüm 3 → işveren hâlâ sürüm 1
  await a1.page.goto("/aday/cv/duzenle");
  await a1.page.getByLabel("Kısa özet").fill("Sürüm üç özeti.");
  await a1.page.getByRole("button", { name: "Kaydet · yeni sürüm" }).click();
  await expect(a1.page.getByText("Kaydedildi · Ana CV sürüm 3.")).toBeVisible();
  await emp.page.reload();
  await expect(emp.page.getByText("Gönderilen sürüm · Ana CV sürüm 1")).toBeVisible();
  await expect(emp.page.getByRole("region", { name: "CV önizlemesi" })).not.toContainText("Sürüm üç özeti");

  // Tekrar · aynı ilana ikinci başvuru yok (düğme kalkar)
  await a1.page.goto(jobUrl);
  await expect(a1.page.getByText(/Başvurdun · Mülakat/)).toBeVisible();
  await expect(a1.page.getByRole("button", { name: "Başvur", exact: true })).toHaveCount(0);

  // U11 · Aday 2 birinci adayın hiçbir verisini görmez; işveren sayfasına giremez
  const a2 = await signUp(browser, "aday", "Aday Iki");
  await onboard(a2.page);
  await a2.page.goto("/aday/basvurular");
  await expect(a2.page.getByText("Henüz kayıt yok")).toBeVisible();
  await a2.page.goto("/aday/cv");
  await expect(a2.page.getByText("Henüz CV’n yok")).toBeVisible();
  await a2.page.goto("/isveren/basvurular");
  await a2.page.waitForURL("**/aday");

  // U9 · İşveren ilanı kapatır → aday 2 listesinden çıkar; aday 1'in başvurusu ve takibi durur
  await emp.page.goto("/isveren/ilanlar");
  const row = emp.page.locator("div.rounded-xl").filter({ hasText: JOB_TITLE }).last();
  await row.getByRole("button", { name: "Kapat" }).click();
  await expect(row.getByText("Kapalı")).toBeVisible();
  await a2.page.goto("/aday/ilanlar");
  await a2.page.getByRole("searchbox").fill("Doğumhane");
  await expect(a2.page.getByRole("link", { name: JOB_TITLE })).toHaveCount(0);
  await a1.page.goto("/aday/basvurular");
  await expect(a1.page.getByText("İlan kapandı").filter({ visible: true }).first()).toBeVisible();

  // U12 · Hak bitince "hak bitti"; çift tıkta tek hak
  await a2.page.goto("/aday");
  const runBtn = a2.page.getByRole("button", { name: "Eşleştirmeyi çalıştır" });
  await runBtn.dblclick();
  await expect(a2.page.getByText("2 eşleştirme hakkı")).toBeVisible();
  for (const left of [1, 0]) {
    await a2.page.getByRole("button", { name: /Eşleştirmeyi yenile/ }).click();
    await expect(a2.page.getByText(`${left} eşleştirme hakkı`)).toBeVisible();
  }
  await expect(a2.page.getByRole("button", { name: /Eşleştirmeyi yenile/ })).toBeDisabled();
  await expect(a2.page.getByText(/Bu ay hakkın bitti/)).toBeVisible();

  // Kalite · 390 px taşma yok, sayfa hatası yok
  for (const p of ["/aday", "/aday/ilanlar", "/aday/cv", "/aday/basvurular", "/aday/ayarlar"]) await noOverflow(a1.page, p);
  await noOverflow(a1.page, jobUrl.replace(/^https?:\/\/[^/]+/, ""));
  for (const p of ["/isveren", "/isveren/ilanlar", "/isveren/basvurular", "/isveren/sirket", "/isveren/ilan/yeni"]) await noOverflow(emp.page, p);
  expect([...emp.errors, ...a1.errors, ...a2.errors]).toEqual([]);
});
