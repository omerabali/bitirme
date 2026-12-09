# 04 · 25 Aralık 2026 sürümü (v0.2 · Gerçek veri)

> **Bu belge neyi anlatır?** 25 Aralık teslim sürümünün amacını, 7 Aralık’tan farkını, uçtan uca çalışacak senaryoları, örnek veriyle kalacak parçaları, iş paketlerini, takvimi, demo senaryosunu ve kabul ölçütlerini.
> **Önceki:** [03 · Teknik tasarım](03-teknik-tasarim.md) · **Sonraki:** [05 · Mayıs 2027 yol haritası](05-yol-haritasi-mayis-2027.md)

---

## 1. Amaç

**Prototipten gerçek uygulamaya geçmek:** gerçek hesaplar, ortak bulut veritabanı, kalıcı veri, satır düzeyinde güvenlik ve iki tarafın gerçekten bağlanması. Farklı bilgisayarlardaki aday ve işveren aynı veriyi görür. Yapay zekâ bu sürümde yoktur; ilgili ekranlar “Örnek” rozetiyle kalır.

Proje genelindeki tamamlanma hedefi **%45–50**’dir (hesap: [05 · 2](05-yol-haritasi-mayis-2027.md#2-tamamlanma-oranı)).

## 2. 7 Aralık ile 25 Aralık arasındaki fark

| Konu | 7 Aralık (v0.1) | 25 Aralık (v0.2) |
|---|---|---|
| Hesap | Yok; şifresiz düğmeler | E-posta + şifre; aday ve işveren rolü; çıkış; şifre sıfırlama |
| Veri | Tarayıcıda; yalnızca o tarayıcı | Supabase PostgreSQL; her bilgisayardan aynı veri |
| Güvenlik | Yok | RLS, sütun izinleri, depolama kuralları |
| Kısa sorular | 4 alan kaydedilir | 6 alan kaydedilir (F1) |
| Plan | Seçim dönemi yeniden başlatır | Dönem korunur (F8); kredi defteri; yalnızca eşleştirme hakkı açık |
| Eşleştirme | Tarayıcıda | Sunucuda, aynı algoritma; istek kimliği veritabanında |
| CV | Tek örnek CV; kabul yerinde değiştirir | Aday CV’sini formla oluşturur; her kayıt yeni değişmez sürüm (F2) |
| İlana özel CV | Tip dışı taslak alanı | Ayrı CV kaydı ve sürümü, elle düzenleme (F3) |
| PDF | Okunmaz; PDF/DOC/DOCX | Yalnızca PDF; yükle, listele, indir, sil; okunmaz (F4) |
| Başvuru | Durum menüsüyle temsil | “Başvur” penceresi; sürüm seçimi; işveren paneline düşer (F5) |
| İşveren başvuruları | Örnek, sayfa belleğinde, başlıkla bağlı | Gerçek, kalıcı, ilan kimliğiyle (F6) |
| Şirket profili | Sayfa belleğinde | Kalıcı; ilk girişte zorunlu (F7) |
| Testler | 9 birim testi | Birim + yetki senaryoları + repoda uçtan uca testler |

## 3. Uçtan uca çalışacak senaryolar

| # | Senaryo | Kanıt |
|---|---|---|
| U1 | İşveren kayıt olur → şirket profilini doldurur → ilanı taslak kaydeder → yayımlar | Başka bilgisayarda aday ilanı listede görür |
| U2 | Aday kayıt olur → 6 kısa soruyu cevaplar → ücretsiz plan → panoda eşleştirmeyi çalıştırır | Hak 3 → 2; sonuçta U1’deki ilan gerekçesiyle |
| U3 | Aday ilanı kaydeder → takip “Kaydedildi” | Çıkış/giriş sonrası duruyor |
| U4 | Aday CV’sini formla oluşturur (sürüm 1) → düzenler (sürüm 2) | Sürüm listesinde ikisi; sürüm 1 değişmemiş |
| U5 | Aday ilana özel CV açar ve elle düzenler | Ana CV etkilenmemiş |
| U6 | Aday “Başvur” → sürüm 1’i seçer | İşveren panelinde başvuru ve sürüm 1’in içeriği |
| U7 | İşveren aşamayı “Mülakat” yapar, tarih ve not girer | Adayın takibi “Mülakat”; not adaya görünmüyor; yenileme sonrası duruyor |
| U8 | Aday sürüm 3’ü oluşturur | İşveren hâlâ sürüm 1’i görüyor |
| U9 | İşveren ilanı kapatır | İlan aday listesinden çıkar; başvuru ve takip duruyor |
| U10 | Aday PDF yükler, listeler, indirir, siler | Başka aday dosyaya hiçbir yoldan erişemiyor |
| U11 | İkinci aday giriş yapar | Birinci adayın hiçbir verisini göremiyor |
| U12 | Aday 4. kez eşleştirme dener / çift tıklar | “Hak bitti” / tek hak düşüyor |

## 4. Örnek veriyle kalanlar ve sonraya bırakılanlar

| Kalan (ekranda “Örnek” rozetiyle) | Sonraki sürüm |
|---|---|
| CV analizi, puan, bulgular, Ask AI, Fix AI | v0.4 |
| PDF’ten bilgi çıkarma | v0.3 |
| Model destekli ilana özel CV ve ön yazı; ön yazı şablonla kurulur | v0.5 |
| İşveren panosunda görüntülenme ve yanıt süresi | v0.9 |
| Bildirimler sekmesi | v0.9 |
| Ödeme (Pro ödemesiz “Örnek plan”) | v0.9 |
| Anlamsal eşleştirme, “Bunlar da ilgini çekebilir”, dış ilan | v0.5 |
| Hesap silme, veri indirme, şikâyet, son tarih işi | v0.9 |

Prototipin tarayıcı içi deposu v0.2’de kaldırılır; örnek şirket ve ilanlar veritabanına seed olarak yüklenir.

## 5. Kapsamın gerekçesi

- Kapasite: 8–24 Aralık, kişi başı yaklaşık 45–50 saat (V-06).
- Kritik yol: Ömer’in altyapısı. Bu yüzden Ömer’in paketleri en küçük çalışan parçalara bölündü ve **10 Aralık akşamı** ortak sözleşme `main`’de olacak şekilde sıralandı.
- Kerem ve Murat ilk üç gün veritabanı gerektirmeyen yeni ekranları örnek veriyle yapar; sonra yalnızca veri satırlarını değiştirir.
- Docker bu sürüme alınmadı (K-20); analiz ve PDF okuma dış bağımlılık (B-01, B-02) taşıdığı için ikinci döneme bırakıldı.

## 6. İş paketleri

Kimlik biçimi: **G** = genel ve ortak (Ömer), **A** = aday paneli (Kerem), **I** = işveren paneli (Murat); ardından sürüm ve sıra (ör. G2-03).

### 6.1 Ömer — altyapı, genel ekranlar, ortak sözleşmeler

| Kimlik | İş | Kullanıcıya etkisi | Değişecek yerler | Bekler | Teslim eder | Örnek veriyle yapılabilir mi | Kabul |
|---|---|---|---|---|---|---|---|
| G2-01 | Supabase organizasyonu ve projesi (Frankfurt, V-04); Kerem ve Murat’ı davet; GitHub `main` koruması (V-09) | — | Supabase paneli, GitHub ayarları | — | Proje erişimi, ortam değişkeni adları | — | İkisi de panele giriyor; `main`’e doğrudan gönderim kapalı |
| G2-02 | Migration 1–3 ve seed ([03 · 10](03-teknik-tasarim.md#10-migration-ve-şema-koordinasyonu)) | — | `supabase/` | G2-01 | Tablolar, RLS, fonksiyonlar, depolama, örnek veri | — | 13 tablo, hepsinde RLS; 9 şirket, 15 ilan |
| G2-03 | Uygulamanın Supabase’e bağlanması: tarayıcı ve sunucu istemcileri, proxy, ortam değişkenleri (F10) | Giriş gerektiren sayfalar korunur | `src/lib/`, `src/proxy.ts`, `.env.example`, `package.json` | G2-01 | Bağlantı katmanı | — | Girişsiz `/aday` → giriş; aday `/isveren` → kendi panosu |
| G2-04 | **Ortak veri sözleşmesi:** üretilmiş tipler, satır → ekran tipi dönüştürücüleri, ortak ilan ve başvuru tanımı, sunucu işlemleri için ortak hata biçimi | Yok (temel) | `src/lib/types.ts`, `src/lib/` | G2-02 | Kerem ve Murat’ın kullanacağı tanımlar | — | İlan satırı tek adımda `Job` tipine çevriliyor; iki panel aynı tanımı kullanıyor |
| G2-05 | Kayıt, giriş, çıkış, şifre sıfırlama, giriş sonrası yönlendirme (S-01, S-02, S-04, S-07) | Gerçek hesap | `src/app/kayit`, `giris`, yeni `sifre-sifirla`, `src/features/genel/` | G2-03 | Oturum ve rol | Ekranlar hazır | U1, U2’nin ilk adımları; yarım kalan kullanıcı doğru adıma gidiyor |
| | **10 Aralık akşamı: G2-02…G2-05 tek PR ile `main`’e** | | | | | | |
| G2-06 | Kısa sorular ve plan veritabanına; 6 alanın tamamı (F1); dönemin korunması (F8) (S-03, S-05, S-06) | Tercihler kalıcı | `src/features/genel/Onboarding.tsx`, `src/app/plan`, `src/lib/` | G2-04 | Kalan hak işlemi (Kerem’e) | Evet | Altı alan veritabanında; dönem ortası plan değişikliği dönemi değiştirmiyor |
| G2-07 | Eşleştirme sunucuda + doğrudan düşüm (S-31, S-32b) | Hak güvenli | `src/lib/` (match ve actions sunucu sürümü) | G2-06 | Eşleştirme işlemi (Kerem’e) | Evet (mevcut algoritma) | U2, U12 |
| G2-08 | Bulunamadı ve hata sayfaları; kullanılmayan `JobForm` bileşeninin kaldırılması (F9); prototip deposunun kaldırılması | Tutarlı hata ekranı | `src/app/`, `src/components/`, `src/lib/store.ts` | A2 ve I2 paketleri birleşmiş olmalı | Temiz kod tabanı | — | Olmayan adres düzgün sayfa; tarayıcı deposuna yazan kod kalmadı |
| G2-09 | Yetki senaryoları (Y1–Y20, [06 · 7](06-calisma-duzeni-ve-dogrulama.md#7-sürüm-testleri)) ve repoda uçtan uca testler (Playwright) | — | `supabase/tests/`, test klasörü, `package.json` | G2-02, sonra bütün paketler | Test raporu | Kısmen | Bütün senaryolar geçiyor |
| G2-10 | Entegrasyon, prova, belgelerin güncellenmesi, yedek ekran kaydı | — | `docs/` | Hepsi | Sunum | — | Bölüm 8 |

### 6.2 Kerem — aday paneli

| Kimlik | İş | Kullanıcıya etkisi | Değişecek yerler | Bekler | Teslim eder | Örnek veriyle yapılabilir mi | Kabul |
|---|---|---|---|---|---|---|---|
| A2-01 | İlan listesi, filtreler ve ilan detayı veritabanından (S-19) | Gerçek ilanlar | `src/app/aday/ilanlar`, `ilan/[id]`, `src/features/aday/sunucu` dosyası | G2-04 | — | Hayır | U1’deki ilan listede; taslak adresle açılamıyor |
| A2-02 | Kaydet, takip, durum, not, arşiv (S-28) | Kalıcı takip | `src/app/aday/basvurular`, `TrackingViews.tsx`, `candidateCv.ts` | G2-04 | — | Hayır | U3; başvurulu kayıt silinemiyor |
| A2-03 | **Yeni ekran:** CV oluşturma ve düzenleme formu; sürüm listesi ve “bu sürüme dön” (S-10, S-14); taslağın tarayıcıda tutulması | Aday kendi CV’sini yazar | `src/app/aday/cv` (yeni düzenleme sayfası), `src/features/aday/` | Arayüz için hiçbir şey; kayıt için G2-04 | CV sürümleri (işverene giden içerik) | **Evet: 8–10 Aralık arası örnek veriyle arayüz** | U4; zorunlu alan boşken kaydedilmiyor |
| A2-04 | PDF yükleme, listeleme, indirme, silme; yalnızca PDF (F4) (S-11, S-13) | Dosya saklanır | CV Stüdyosu | G2-02 (depolama) | — | Arayüz evet | U10 |
| A2-05 | **Yeni pencere:** Başvur — sürüm seçimi, isteğe bağlı ön yazı alanı, onay (S-32) | Platform başvurusu | İlan detayı, `src/features/aday/` | Arayüz için hiçbir şey; kayıt için G2-04 | Başvuru (Murat’ın listesine) | **Evet: pencere tasarımı 8–10 Aralık** | U6, U8 |
| A2-06 | İlana özel CV ayrı kayıt; mevcut “Başvuru hazırla” akışının kabulü yeni sürüm üretir (F2, F3) | Ana CV korunur | `PreparationPreview.tsx`, `CvFindingFlow.tsx`, `candidateCv.ts` | A2-03 | — | Hayır | U5; ana CV değişmedi |
| A2-07 | Eşleştirme düğmesi istek kimliğiyle; hak rozeti ve Ayarlar’daki kalan hak (S-31, S-06) | — | `src/app/aday/page.tsx`, `CandidateShell.tsx`, `ayarlar` | G2-07 | — | Hayır | U2, U12 |
| A2-08 | Pano sayaçları ve son etkinlikler gerçek veriden (S-41); Ayarlar’da ad düzenleme; menüde “Çıkış yap” | — | `src/app/aday/page.tsx`, `ayarlar` | G2-05 | — | Kısmen | Yeni hesapta sayaçlar sıfır ve anlamlı |
| A2-09 | Her ekranda yükleniyor, boş ve hata durumları; 390 px | — | Bütün aday ekranları | — | — | Evet | Konsol hatası yok, taşma yok |

### 6.3 Murat — işveren paneli

| Kimlik | İş | Kullanıcıya etkisi | Değişecek yerler | Bekler | Teslim eder | Örnek veriyle yapılabilir mi | Kabul |
|---|---|---|---|---|---|---|---|
| I2-01 | **Yeni akış:** şirket profili zorunlu ilk adım; şirket yoksa diğer sayfalar buraya yönlendirir | İşveren doğru başlar | `src/app/isveren/sirket`, `src/app/isveren/layout.tsx` | Arayüz için hiçbir şey | — | **Evet: 8–10 Aralık** | Yeni işveren önce şirketi dolduruyor |
| I2-02 | Şirket profilinin kaydı (S-15) (F7) | Kalıcı | `src/features/isveren/` sunucu dosyası, `EmployerStateContext.tsx` | G2-04 | Şirket adı (aday kartlarına) | Hayır | Yenileme sonrası duruyor; aday tarafında yeni ad |
| I2-03 | İlan oluştur, düzenle, yayımla, kapat (S-16, S-17, S-18); sihirbaz taslağının tarayıcıda tutulması | Kalıcı ilan | `JobWizard.tsx`, `src/app/isveren/ilan/`, `ilanlar` | G2-04 | İlanlar (Kerem’in listesine) | Hayır | U1, U9; görevsiz ilan yayımlanamıyor |
| I2-04 | Başvurular listesi: örnek adaylar yerine gerçek başvurular; ilan seçici ve aşama sekmeleri (S-34) (F6) | Gerçek başvurular | `src/app/isveren/basvurular`, `EmployerStateContext.tsx` | G2-04; Kerem’in A2-05’i | — | **Arayüz uyumu evet: alanları sözleşmeye göre şimdiden hizala** | U6 |
| I2-05 | Aday detayı: gönderilen sürümün önizlemesi, şart kontrolü, aşama, not, mülakat (S-33, S-34) | — | `basvurular/[id]`, `ApplicantCvPreview.tsx` | I2-04 | Aşama değişikliği (adayın takibine) | Hayır | U7, U8 |
| I2-06 | Pano: aktif ilan, toplam başvuru, grafik, son başvurular gerçek veriden; görüntülenme ve yanıt süresi “örnek” (S-42) | — | `src/app/isveren/page.tsx`, `ApplicationBarChart.tsx` | I2-04 | — | Kısmen | Sayılar veritabanıyla tutarlı |
| I2-07 | Boş durumlar, menüde “Çıkış yap”, 390 px | — | Bütün işveren ekranları | G2-05 | — | Evet | Yeni işveren hesabında ekranlar anlamlı |

### 6.4 Koordinasyon sırası

| Ortak şey | Tek sorumlu | Sıra |
|---|---|---|
| Veri sözleşmesi (`types.ts`, dönüştürücüler, ilan ve başvuru tanımı) | Ömer | G2-04 PR’ı birleşmeden A2-01…A2-08 ve I2-02…I2-06 veriye bağlanmaz |
| Migration | Ömer | Değişiklik isteyen GitHub’da “şema-talebi” açar; Ömer migration + tip üretimini aynı PR’da yapar; birleşince ekip `main`’i çeker |
| Başvuru (iki taraf) | Ömer (fonksiyon), Kerem (oluşturma ekranı), Murat (yönetim ekranı) | G2-04 → A2-05 ve I2-04 paralel → ortak test U6–U8 |
| İlan (iki taraf) | Ömer (tanım), Murat (oluşturma), Kerem (listeleme) | G2-04 → I2-03 ve A2-01 paralel → U1 |
| Prototip deposunun kaldırılması | Ömer | Kerem ve Murat’ın bütün `useDemo` kullanımları kalktıktan sonra (G2-08) |

### 6.5 PR incelemesinde kontrol edilecekler

- Yalnızca kendi klasörlerine yazılmış mı? (Ortak dosya değiştiyse PR Ömer’in mi?)
- Kullanıcı kimliği istemciden alınıyor mu? (Alınmamalı.)
- Birden çok kaydı değiştiren iş veritabanı fonksiyonuyla mı yapılıyor?
- Hak harcayan ve başvuru gibi işlemlerde istek kimliği var mı?
- Yükleniyor, boş ve hata durumları var mı? 390 px’te taşma, konsolda hata var mı?
- Örnek adlar “(örnek)” etiketli mi; test e-postaları `example.com` mu?
- Lint, birim testleri ve üretim derlemesi hatasız mı?
- İlgili kabul senaryosu (U1–U12) PR açıklamasında nasıl denendiğiyle yazılmış mı?

## 7. Takvim

| Tarih | Ömer | Kerem | Murat |
|---|---|---|---|
| Pzt 8 Ara | G2-01, G2-02 başlangıç | Supabase davetini kabul; [03](03-teknik-tasarim.md) bölüm 4–7’yi oku; A2-03 arayüz | Aynı okuma; I2-01 |
| Sal 9 Ara | G2-02, G2-03 | A2-03 arayüz | I2-01; I2-04 alan uyumu |
| Çar 10 Ara | G2-04, G2-05 → **akşam PR** | A2-05 pencere tasarımı | I2-04 alan uyumu |
| Per 11 – Cum 12 | PR incelemeleri; G2-06 | `main`’i çek; A2-01 | `main`’i çek; I2-02, I2-03 |
| Cmt 13 – Paz 14 | G2-07 | A2-02 | I2-03 |
| Pzt 15 – Çar 17 | G2-09 yetki senaryoları | A2-03 kayıt, A2-04 | I2-04, I2-05 |
| Çar 17 | **Kapsam gözden geçirme:** yetişmeyecek iş açıkça kapsamdan çıkarılır | | |
| Per 18 – Cum 19 | Ortak test U6–U8; G2-09 uçtan uca | A2-05, A2-06 | I2-05, I2-06 |
| Cmt 20 – Paz 21 | **Özellik dondurma**; G2-08 | A2-07, A2-08, A2-09; PR | I2-07; PR |
| Pzt 22 – Çar 24 | Üç hesapla prova, hata düzeltme, G2-10 | Hata düzeltme | Hata düzeltme |
| **Per 25 Ara** | **Teslim ve sunum** | | |

## 8. Teslim

### 8.1 Gösterim senaryosu (8–10 dakika)

1. Hazırlık (24 Aralık akşamı): Supabase projesi açık mı kontrol edilir (B-05). Üç tarayıcı profili: İşveren, Aday 1, Aday 2. Hesaplar canlı açılacaksa e-posta doğrulama ayarı kontrol edilir (V-07).
2. İşveren: kayıt → şirket profili → yeni ilan → yayımla (U1).
3. Aday 1: kayıt → kısa sorular → ücretsiz plan → eşleştirme → yeni ilan gerekçesiyle listede (U2).
4. Aday 1: CV formu → kaydet (sürüm 1) → PDF yükle (U4, U10).
5. Aday 1: ilan → Başvur → sürüm 1 (U6).
6. İşveren: başvuru → sürüm 1 önizlemesi → Mülakat + tarih + not (U7).
7. Aday 1: Başvurularım → “Mülakat”; CV’yi düzenle → sürüm 2; işveren hâlâ sürüm 1’i görüyor (U8).
8. Aday 2: giriş → Aday 1’in hiçbir verisi yok (U11).
9. Kapanış: veri modeli şeması ve yetki kuralları; ikinci dönem planı ([05](05-yol-haritasi-mayis-2027.md)).

### 8.2 Kabul listesi

| Kontrol | Nasıl |
|---|---|
| Normal akış | U1–U10 üç tarayıcıda baştan sona |
| Hata durumları | Hatalı şifre; aynı e-postayla ikinci kayıt; görevsiz ilan yayını; aynı ilana ikinci başvuru; 6 MB veya PDF olmayan dosya; hak bitince eşleştirme; ağ kesikken kayıt |
| Erişim sınırı | U11; aday işveren adresine giriyor → yönlendirme ve boş veri; işveren başka şirketin başvurusunu adresle açmaya çalışıyor → bulunamadı; [06 · 7](06-calisma-duzeni-ve-dogrulama.md#7-sürüm-testleri) yetki senaryoları |
| Tekrar | Çift tıkla eşleştirme, başvuru, ilan yayımı, CV kaydı → tek etki |
| Kalite | Lint, birim testleri, üretim derlemesi hatasız; 390 px’te taşma yok; konsolda hata yok |
| Dürüstlük | Örnek kalan ekranlarda “Örnek” rozeti; örnek adlar “(örnek)” |

### 8.3 Bilinen eksikler (sunumda söylenecek)

- Analiz, Ask AI, Fix AI ve ön yazı örnek akış.
- PDF okunmuyor, yalnızca saklanıyor.
- Eşleştirme kelime tabanlı.
- Ödeme yok; Pro “Örnek plan”.
- Bildirim e-postası yok; işveren panosunda görüntülenme ve yanıt süresi örnek.

## 9. Kod durumu (9 Aralık)

v0.2 kapsamının kodu tek dalda (`kisi1/v02-supabase`) yazıldı ve yerel bir Supabase eşdeğerinde (PostgreSQL + Auth + Data API) doğrulandı. Gerçek bulut projesine bağlanmak için kalan tek iş G2-01’dir: proje açılır, [supabase/README.md](../supabase/README.md)’deki adımlar uygulanır, anahtarlar `.env.local`’e yazılır.

| Paket | Durum | Not |
|---|---|---|
| G2-01 | **Bekliyor** | Supabase projesi, davetler, `main` koruması (Ömer, panelden) |
| G2-02 … G2-09 | Kodda tamam | 3 migration + seed; bağlantı katmanı ve proxy; ortak tipler ve dönüştürücüler; hesap ekranları; kısa sorular ve plan; sunucuda eşleştirme; prototip deposu ve `JobForm` kaldırıldı; bulunamadı ve hata sayfaları; yetki testleri ve uçtan uca test repoda |
| A2-01 … A2-09 | Kodda tamam | İlanlar ve detay, takip (not, arşiv, kaldır), CV formu ve sürümler, “bu sürüme dön”, PDF yükle/indir/sil, Başvur penceresi, ilana özel CV, pano ve ayarlar |
| I2-01 … I2-07 | Kodda tamam | Zorunlu şirket adımı, ilan oluştur/düzenle/yayımla/kapat, başvurular, aday detayı (aşama, sonuç, mülakat, not), pano, çıkış |
| G2-10 | Bekliyor | Bulut projesinde üç hesapla prova, ekran kaydı |

| Doğrulama | Sonuç |
|---|---|
| Yetki senaryoları Y1–Y20 (+ U9) | 21/21 geçti |
| Uçtan uca U1–U12, 390 px taşma, sayfa hatası | Geçti |
| Birim testleri, lint, tip denetimi, üretim derlemesi | Hatasız |

Kerem ve Murat’ın bu sürümdeki görevi kodu yeniden yazmak değil: kendi panelini bulut projesinde baştan sona denemek, bulduğu sorunu GitHub’da kayıt olarak açmak ve düzeltmeyi kendi dalında yapmaktır. Planlanan kapsam değişikliği yok; yalnızca işveren notu ayrı tabloya taşındı (K-28).

## 10. Sonrası

v0.3 (CV okuma) için ilk işler 4 Ocak’tan sonra başlar; Ocak’ın ilk yarısı sınav dönemidir (V-05). Ayrıntı: [05](05-yol-haritasi-mayis-2027.md).
