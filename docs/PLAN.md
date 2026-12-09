# ProofCV — Proje planı (3 aşama)

> **Tarihî kayıt.** Bu belge 7 Aralık 2026 hazırlığı için yazıldı. Güncel plan: [04 · 25 Aralık sürümü](04-surum-25-aralik.md) ve [05 · Mayıs 2027 yol haritası](05-yol-haritasi-mayis-2027.md); giriş: [00 · Başlangıç](00-baslangic.md). Final hedefi Haziran’dan Mayıs başına alındı ([07 · K-22](07-karar-kaydi.md)).

Proje iki dönemlik. Bu dönemin sonunda (25 Aralık) projenin yaklaşık **%40–50’si** bitmiş olacak.

| Aşama | Tarih | Ne çalışıyor | Yüzde |
|---|---|---|---|
| **1. Ön prototip** | 7 Aralık | Bütün ana ekranlar tasarlanmış, animasyonlu, örnek (mock) veriyle tıklanabilir. Veritabanı ve yapay zekâ yok. | ~%15 |
| **2. Dönem sonu** | 25 Aralık | Supabase bağlı: gerçek kayıt/giriş, profil ve kısa sorular kaydı, ilan oluşturma ve listeleme, başvuru ve takip kaydı, CV’yi elle oluşturma ve PDF yükleme (ayrıştırma yok). Kalan ekran tasarımları. Docker. | ~%45 |
| **3. İkinci dönem** | Şubat–Haziran | CV ayrıştırma (RAG bileşeni), CV analizi, Ask AI / Fix AI, eşleştirme (önce kelime, sonra pgvector), ilana özel CV ve PDF, plan/kota/ödeme deneme ortamı, dış ilan kaynağı, test, kullanıcı pilotu, final raporu. | %100 |

---

## 1. Aşama — 7 Aralık ön prototip

**Hedef:** Hocaya “ürün böyle görünecek ve böyle çalışacak” demek. Her ekran gerçek bir ürün gibi dolu, hareketli ve tutarlı görünmeli. Veriler örnek; bu sunumda açıkça söylenir.

**Görsel çıta:** JobStep.io seviyesinde cilalı bir SaaS arayüzü, ama kendi tasarımımızla (renk, font ve logo ProofCV’nin). Her tıklanabilir şeyde hover, sayfa girişinde animasyon, listelerde sıralı beliriş, puanlarda sayaç ve halka animasyonu, boş durum ve yükleniyor iskeletleri.

### İş bölümü (herkes yalnızca kendi klasörüne yazar)

| Kişi | Ekranlar | Yazabileceği yerler |
|---|---|---|
| **Kişi 1 — Ömer** | Açılış sayfası, giriş, kayıt, kısa sorular (adım adım), plan/fiyatlar; ortak tasarım dili ve entegrasyon | `src/app/page.tsx`, `src/app/giris`, `kayit`, `baslangic`, `plan`, `src/features/genel/`, `src/mocks/genel.ts`, ortak dosyalar |
| **Kişi 2 — Aday paneli** | Pano, İlanlar (arama + filtre), İlan detayı, CV Stüdyosu (CV önizleme + analiz + Ask/Fix AI), Başvurularım, Ayarlar | `src/app/aday/`, `src/features/aday/`, `src/mocks/aday.ts` |
| **Kişi 3 — İşveren paneli** | Pano, İlanlarım, Yeni ilan (adım adım), Başvurular, Aday detayı, Şirket profili | `src/app/isveren/`, `src/features/isveren/`, `src/mocks/isveren.ts` |

**Ortak dosyalar** (yalnızca Kişi 1 değiştirir, diğerleri ihtiyacı söyler): `src/lib/*`, `src/data/seed.ts`, `src/components/*`, `src/app/globals.css`, `src/app/layout.tsx`, `package.json`.

Herkesin promptu `docs/promptlar/` klasöründe. Promptu kendi yapay zekâ aracına (Claude Code, Cursor vb.) depo açıkken verir.

### Takvim

| Gün | Ne yapılır |
|---|---|
| **Cuma 4 Aralık** | Depo GitHub’a konur, herkes klonlar ve `npm install && npm run dev` ile açar. Herkes kendi dalını açar ve promptunu çalıştırır. Akşam ilk PR. |
| **Cumartesi 5 Aralık** | Ekranlar tamamlanır, mobil kontrol edilir. Akşam bütün PR’lar `main`’e birleşir, birlikte tıklanır. |
| **Pazar 6 Aralık** | **Yeni özellik yok.** Hata düzeltme, tam prova, yedek ekran kaydı. |
| **Pazartesi 7 Aralık** | Sunum. Uygulama `npm run build && npm start` ile önceden açık. |

### Sunum akışı (5–7 dk)
1. Açılış sayfası → Başla → kayıt → kısa sorular (Ebe, Ankara, Staj) → ücretsiz plan.
2. Aday panosu → İlanlar → bir ilan → CV Stüdyosu’nda analiz ve Ask/Fix AI örneği → Başvurularım.
3. İşveren paneli → Yeni ilan → yayımla → başvurular → aday detayı.
4. Aday tarafında yeni ilanın önerilerde göründüğünü göster.
5. Kapanış: “Bu dönem sonunda veritabanı ve gerçek kayıtlar, ikinci dönem yapay zekâ ve eşleştirme.”

### Kabul (Pazar provası)
- [ ] Bütün ekranlar açılıyor, ana akış baştan sona tıklanıyor.
- [ ] Her butonda/kartta hover var, sayfalarda giriş animasyonu var, 390 px mobilde taşma yok.
- [ ] İşverenin yayımladığı ilan aday tarafında görünüyor.
- [ ] Ekrandaki tüm kişi ve kurumlar “(örnek)”.
- [ ] `npm run lint` ve `npm run build` hatasız.

---

## 2. Aşama — 25 Aralık (dönem sonu, ~%45)

| Kişi | İş |
|---|---|
| **Kişi 1** | Supabase organizasyonu ve proje, Auth (aday/işveren rolleri), veri modeli ve SQL migration’ları, satır düzeyi güvenlik, `src/lib/store.ts`’in Supabase’e taşınması, Docker Compose, kurulum betiği |
| **Kişi 2** | Aday: kayıt sonrası profil ve kısa soruların DB’ye kaydı, ilanların DB’den listelenmesi ve filtrelenmesi, ilan kaydetme, başvuru ve takip kayıtları, CV’yi elle oluşturma formu (DB’ye kayıt), PDF yükleme (depolamaya kayıt, ayrıştırma yok) |
| **Kişi 3** | İşveren: şirket profili kaydı, ilan oluşturma/düzenleme/kapatma (DB), gelen başvuruların listelenmesi, başvuru durumu güncelleme, gönderilen CV sürümünü görüntüleme |

Bu aşamada eşleştirme hâlâ basit filtre ve kelime sıralaması; yapay zekâ yok.

## 3. Aşama — İkinci dönem

| Ay | İş |
|---|---|
| Şubat | CV ayrıştırma: Ömer’in RAG bileşeninin Python servisi olarak bağlanması |
| Mart | CV analizi, Ask AI, Fix AI (OpenAI), onay ve yeniden değerlendirme |
| Nisan | Eşleştirme: kelime tabanlı → pgvector anlamsal sıralama, gerekçeler |
| Mayıs | İlana özel CV ve ön yazı, PDF, plan/kota, ödeme deneme ortamı, tek dış ilan kaynağı pilotu |
| Haziran | Uçtan uca test, kullanıcı pilotu, dağıtım, final raporu ve sunum |

---

## Git kuralları (kısa)
- `main`’e doğrudan yazılmaz. Dal adı: `kisi1/...`, `kisi2/...`, `kisi3/...`.
- Her iş PR ile gelir, diğer iki kişiden biri onaylar, **PR’ı açan birleştirir** (Squash and merge).
- Herkes günde bir kez `git pull origin main` yapar.
- Herkes yalnızca kendi klasörüne yazdığı için çakışma olmaz. Ortak dosyada değişiklik gerekirse Ömer’e söylenir.
