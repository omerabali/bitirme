# 00 · ProofCV proje rehberi ve ajan başlangıcı

> **Bu belge her oturumun başlangıç noktasıdır.** Projeye yeni katılan geliştirici veya yapay zekâ ajanı önce bunu okur. Ürünü, bugünkü mimariyi, belge sırasını, görev bulmayı ve koordinasyon kurallarını tek sayfada verir.
> **Belgelerin dili:** Türkçe. **Kod içermez;** teknik ayrıntılar metin, tablo, alan tanımı, akış adımı ve kabul ölçütüyle anlatılır.
> **Son güncelleme:** 6 Aralık 2026 · `main` · `e094a82`

---

## 1. ProofCV nedir?

Staj ve ilk iş arayanlar için **Türkçe, iki taraflı, meslekten bağımsız** bir CV ve ilan platformu. Kırklareli Üniversitesi Yazılım Mühendisliği bitirme projesidir; üç kişi, iki dönem.

- **Aday** kayıt olur, birkaç kısa soruyla ne aradığını söyler (meslek, şehir, çalışma türü), CV’sini yükler veya sıfırdan oluşturur. Sistem CV’yi analiz eder; bilgi eksikse **Ask AI** sorar, yeterliyse **Fix AI** değişiklik önerir; her değişikliği aday onaylar. Aday tercihlerine uyan ilanları **gerekçesiyle** görür, bir ilan için **ana CV’den ayrı bir sürüm** ve ön yazı hazırlar, başvurur, başvurusunu takip eder.
- **İşveren** şirket profilini oluşturur, **ücretsiz** ilan yayımlar, gelen başvuruları ve adayın gönderdiği CV sürümünü görür, aşamayı yönetir.
- **Değişmez kurallar:** adayın beyan etmediği hiçbir bilgi CV’ye girmez; gönderilen CV sürümü sonradan değişmez; listeye bakmak ücretsizdir; herkes yalnızca kendi verisini görür; benzerlik puanı işe alınma olasılığı değildir; örnek veri “(örnek)” etiketlidir.
- Ürün referansı JobStep.io’nun aday akışıdır; ad, tasarım ve metinler bize aittir.

## 2. Bugün nerede duruyoruz?

| | |
|---|---|
| Sürüm | **v0.1 · Ön prototip** (7 Aralık 2026) |
| Ne çalışıyor | Bütün ekranlar; eşleştirme ve kullanım hakkı (kelime tabanlı, testli); takip ve gönderilen sürüm etiketi; işverenin yayımladığı ilanın aynı tarayıcıda adaya düşmesi |
| Ne örnek | Analiz, Ask AI, Fix AI, ön yazı; işveren tarafındaki başvurular; CV yükleme |
| Ne yok | Gerçek hesap, veritabanı, dosya okuma, yapay zekâ, ödeme, Docker |
| Veri | Tarayıcının yerel deposu; farklı bilgisayarlar paylaşmaz |
| Kalite | Lint temiz; 9/9 birim testi; derleme başarılı; 390 px’te taşma yok |
| Sıradaki | **v0.2 · Gerçek veri** — 25 Aralık 2026 ([04](04-surum-25-aralik.md)) |

Ayrıntı: [01 · Mevcut durum envanteri](01-durum-7-aralik.md).

## 3. Mimari tek bakışta

| Katman | Bugün | v0.2 ve sonrası |
|---|---|---|
| Arayüz | Next.js 16 + TypeScript + Tailwind v4 | Aynı |
| Veri erişimi | Tarayıcı içi depo + saf işlem fonksiyonları | Next.js sunucu işlemleri + PostgreSQL fonksiyonları |
| Veri | Tarayıcının yerel deposu | Supabase PostgreSQL (RLS, JSONB, pgvector) |
| Kimlik | Yok | Supabase Auth |
| Dosya | Yok | Supabase Storage (özel) |
| CV okuma | Yok | Python CV servisi, Docker (v0.3) |
| Yapay zekâ | Yok | OpenAI, yalnızca sunucuda (v0.4) |
| Ödeme | Yok | Deneme ortamı veya demo modu (v0.9) |

Ayrıntı: [03 · Teknik tasarım](03-teknik-tasarim.md).

## 4. Okuma sırası

| Sıra | Belge | Ne zaman |
|---|---|---|
| 1 | **00 · Başlangıç** (bu belge) | Her oturum |
| 2 | [07 · Karar ve varsayım kaydı](07-karar-kaydi.md) — yalnızca bölüm 1 (kararlar) ve 5 (açık çelişkiler) | Her oturum, kısa |
| 3 | [01 · 7 Aralık mevcut durum envanteri](01-durum-7-aralik.md) | İlk oturum; dokunacağın özelliğin satırı her seferinde |
| 4 | [02 · Ürün akışları ve ekran davranışları](02-urun-akislari.md) — çalışacağın bölüm | Göreve başlamadan |
| 5 | [03 · Teknik tasarım ve modül sözleşmeleri](03-teknik-tasarim.md) — bölüm 1, 4, 5 ve çağıracağın işlemin sözleşmesi (bölüm 7) | Göreve başlamadan |
| 6 | [04 · 25 Aralık sürümü](04-surum-25-aralik.md) veya [05 · Mayıs 2027 yol haritası](05-yol-haritasi-mayis-2027.md) — kendi iş paketin | Görev seçerken |
| 7 | [06 · Ekip çalışma düzeni ve doğrulama](06-calisma-duzeni-ve-dogrulama.md) | İlk oturum; PR açmadan önce bölüm 3 ve 7 |
| — | [TASARIM.md](TASARIM.md) | Arayüz işi yapıyorsan |
| — | [../CLAUDE.md](../CLAUDE.md), [../CONTRIBUTING.md](../CONTRIBUTING.md) | Ajan ve katkı kuralları |
| — | [PLAN.md](PLAN.md), [promptlar/](promptlar/) | Tarihî kayıt (7 Aralık hazırlığı); güncel plan 04 ve 05 |

## 5. Görev bulma

1. GitHub panosunda **kendi alanındaki** (`genel`, `aday`, `isveren` etiketi), `engel` etiketi olmayan ve kilometre taşı en yakın görevi al.
2. Pano boşsa sürüm belgesindeki iş paketi tablosunda sırası gelen paketi al: 25 Aralık için [04](04-surum-25-aralik.md) bölüm 6 (İş paketleri), sonrası için [05 · 3](05-yol-haritasi-mayis-2027.md#3-sürümler).
3. Paketin “Bekler” sütunundaki iş bitmemişse “Örnek veriyle yapılabilir mi” sütununa bak: evetse arayüzü örnek veriyle yap; hayırsa bir sonraki paketi al.
4. Başlamadan planını yaz ve geliştiricinin onayını al.

### 25 Aralık için ilk görevler

| Kişi | İlk görev | Neden ilk |
|---|---|---|
| Ömer | G2-01 → G2-02 → G2-03 → G2-04 → G2-05; **10 Aralık akşamı tek PR** | Herkesin veriye bağlanması bu sözleşmeyi bekliyor |
| Kerem | A2-03 CV oluşturma formu (örnek veriyle arayüz), sonra A2-05 Başvur penceresi | Veritabanı gerektirmez; 10 Aralık’tan sonra veriye bağlanır |
| Murat | I2-01 şirket profili zorunlu adımı, sonra I2-04 alan uyumu | Veritabanı gerektirmez |

## 6. Koordinasyon noktaları

| Durum | Ne yaparsın |
|---|---|
| Ortak bir tipe, ilan veya başvuru tanımına alan lazım | GitHub’da `sozlesme` görevi; Ömer ekler, sen `main`’i çekersin |
| Tabloya, politikaya, fonksiyona değişiklik lazım | `sema-talebi` görevi; migration’ı Ömer yazar |
| Ortak bileşen veya paket lazım | Ömer’e görev; o eklemeden kendi alanında geçici bileşen yazabilirsin |
| Aday ve işveren tarafı aynı veriye dokunuyor (ilan, başvuru) | Tanım Ömer’de; Kerem oluşturan/okuyan aday ekranını, Murat işveren ekranını yapar; ortak kabul senaryosu birlikte denenir ([04 · 6.4](04-surum-25-aralik.md#64-koordinasyon-sırası)) |
| Belgeyle kod veya iki belge çelişiyor | [07 · 5](07-karar-kaydi.md#5-açık-çelişkiler)’e satır ekle, varsayımla devam et, PR’da satır kimliğini yaz |
| Bir iş yetişmeyecek | Sürüm ortasındaki kapsam gözden geçirmesinde (25 Aralık için 17 Aralık) söyle |

## 7. Hızlı kurallar

- Yalnızca kendi klasörlerine yaz; `main`’de çalışma; `main`’e PR ile gir.
- Kullanıcı kimliğini istemciden alma; birden çok kaydı değiştiren işi veritabanı fonksiyonuyla yap; hak harcayan ve başvuru gibi işlemlerde istek kimliği taşı.
- RLS izin vermediğinde sorgu **boş döner**, hata vermez; “veri gelmiyor” ise önce RLS’e bak.
- Yeni metinlerde gerçek kişi, kurum, marka adı kullanma; örnekler “(örnek)”; test e-postaları `example.com`.
- PR öncesi: lint, birim testleri, üretim derlemesi; 390 px; konsol hatası yok.
- Gizli anahtarları depoya, mesaja, ekran görüntüsüne koyma; service role anahtarını uygulama kodunda kullanma.

## 8. Sürüm sözlüğü

| Sürüm | Ad | Tarih |
|---|---|---|
| v0.1 | Ön prototip | 7 Aralık 2026 (tamam) |
| v0.2 | Gerçek veri | 25 Aralık 2026 |
| v0.3 | CV okuma | 28 Şubat 2027 |
| v0.4 | Analiz ve iyileştirme | 28 Mart 2027 |
| v0.5 | Anlamsal eşleştirme ve ilana özel belge | 18 Nisan 2027 |
| v0.9 | Sunum adayı | 30 Nisan 2027 |
| v1.0 | Final | Mayıs 2027 başı (varsayım V-01) |

## 9. Temel kavramlar

| Kavram | Anlamı |
|---|---|
| CV sürümü | CV’nin değişmez anlık görüntüsü; her kayıt yeni sürüm |
| İlana özel CV | Ana CV’den ayrı, bir ilana bağlı CV; kendi sürümleri var |
| Bulgu | Analizin bulduğu tek sorun (bölüm, metin, gerekçe, öncelik) |
| Ask AI / Fix AI | Eksik bilgiyi soran / doğrulanmış bilgiyle değişiklik öneren işlev |
| Kredi (hak) | Özellik bazında aylık kullanım sınırı; defterde tutulur |
| İstek kimliği | Aynı işlemin iki kez uygulanmasını engelleyen tek seferlik kimlik |
| Takip kaydı | Adayın kaydettiği veya başvurduğu ilanın kaydı |
| Başvuru | Platform ilanına yapılan, işverenin gördüğü kayıt |
| RLS | Veritabanında satır düzeyi erişim kuralı |
| Migration | Şemayı değiştiren, Git’te saklanan SQL dosyası; yalnızca Ömer |
| S-xx | [03 · 7](03-teknik-tasarim.md#7-modül-sözleşmeleri)’deki işlem sözleşmesi |
| G/A/I + sürüm | İş paketi kimliği: genel (Ömer), aday (Kerem), işveren (Murat) |
| K / V / B / E / Ç | Karar, varsayım, bağımlılık, ertelenen iş, çelişki ([07](07-karar-kaydi.md)) |
