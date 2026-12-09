# 03 · Teknik tasarım ve modül sözleşmeleri

> **Bu belge neyi anlatır?** Hangi teknolojinin nerede, hangi sorumlulukla ve hangi sınırlar içinde kullanıldığını; ortamları; veri modelini; erişim kurallarını; kredi sistemini; modüllerin birbirinden beklediği sözleşmeleri; yapay zekâ veri ilkelerini; eşleştirmeyi; migration koordinasyonunu ve güvenliği.
> **Kod içermez.** Alan adları ve dosya yolları yalnızca isim olarak geçer.
> **Önceki:** [02 · Ürün akışları](02-urun-akislari.md) · **Sonraki:** [04 · 25 Aralık sürümü](04-surum-25-aralik.md)

---

## 1. Mimari özet

### 1.1 Bugün (v0.1)

Tek bir Next.js uygulaması. Bütün veri tarayıcının yerel deposundadır. Ekranlar veriyi tek bir okuma kancasıyla alır, her değişikliği saf bir işlem fonksiyonuyla yapar ([src/lib/store.ts](../src/lib/store.ts), [src/lib/actions.ts](../src/lib/actions.ts)). Sunucu tarafı yoktur. Ayrıntı: [01](01-durum-7-aralik.md).

### 1.2 Hedef (v0.2 ve sonrası)

| Katman | Bileşen | Görev |
|---|---|---|
| Sunum | Next.js istemci bileşenleri | Ekranlar, form doğrulama (kolaylık için), istek kimliği üretme, kaydedilmemiş taslakları tarayıcıda tutma |
| İstek ara katmanı | Next.js “proxy” | Oturumu yenileme; giriş gerektiren sayfaları koruma; role göre doğru panele yönlendirme |
| Uygulama sunucusu | Sunucu işlemleri (Server Actions) ve ödeme bildirimi ucu (Route Handler) | Bütün okuma ve yazma, girdi doğrulama, iş kuralları, satırları ekran tiplerine çevirme, dış servis çağrıları |
| Veri | Supabase PostgreSQL | Kalıcı veri, RLS, veritabanı fonksiyonları, tetikleyiciler, JSONB içerik, pgvector |
| Kimlik | Supabase Auth | Hesap, şifre, oturum, e-posta doğrulama, şifre sıfırlama |
| Dosya | Supabase Storage | Yüklenen CV PDF’leri ve üretilen belgeler (özel alanlar) |
| CV okuma | Python CV servisi (v0.3) | PDF’ten metin, bölüm, kayıt ve alan çıkarma |
| Model | OpenAI (v0.4) | Değerlendirme, Ask AI, Fix AI, gerekçe ve ön yazı metni, embedding |
| Ödeme | Ödeme sağlayıcısı deneme ortamı veya demo modu (v0.9) | Pro yetkisi |
| Zamanlanmış işler | Veritabanı zamanlayıcısı (V-14) | Son tarih, hak iadesi, temizlik, embedding |

### 1.3 Değişmez ilkeler

1. Tarayıcı veritabanına doğrudan yazmaz; tek istisna adayın kendi klasörüne CV dosyası yüklemesi (K-08).
2. Sunucu işlemleri **kullanıcının oturumuyla** çalışır; yönetici anahtarıyla değil. RLS her sorguda devrededir (K-06, K-09).
3. Kullanıcı kimliği her işlemde oturumdan okunur; istemciden gelen kimliğe güvenilmez.
4. Birden çok kaydı birlikte değiştiren işler tek bir veritabanı fonksiyonunda ve tek işlemde yapılır; yarım kayıt kalmaz.
5. Ekranlar veri sözleşmesine bağlıdır ([src/lib/types.ts](../src/lib/types.ts)); veritabanı satırları sunucuda bu tiplere çevrilir. Aday ve işveren tarafı **aynı ilan ve başvuru tanımlarını** kullanır; bu tanımların tek sorumlusu Ömer’dir (K-19).
6. Hak harcayan ve dış servise giden her işlem bir **istek kimliği** taşır.

---

## 2. Teknolojiler ve sorumlulukları

| Teknoloji | Bugün | Karar | Nerede | Sorumluluk | Sınır |
|---|---|---|---|---|---|
| **Next.js 16 (App Router), React 19, TypeScript** | Var | Devam | Bütün arayüz ve uygulama sunucusu | Sayfalar, sunucu işlemleri, proxy, ödeme bildirimi ucu | İş kuralı veritabanı fonksiyonunda olabiliyorsa orada; sunucu işlemi ince kalır. Next.js 16 kuralları K-24 |
| **Tailwind CSS v4, motion, lucide-react** | Var | Devam | Arayüz | Tasarım token’ları ve hareket ([TASARIM.md](TASARIM.md)) | Yeni renk/yazı tipi yalnızca Ömer |
| **Backend** | Yok | Ayrı bir backend sunucusu **yazılmaz** | Next.js sunucu işlemleri + PostgreSQL fonksiyonları | Doğrulama, yetki, iş kuralı, işlem bütünlüğü | Python servisi yalnızca CV okuma için (aşağıda) |
| **Supabase Auth** | Yok | v0.2 | Kayıt, giriş, oturum | E-posta + şifre; rol meta verisiyle kayıt; doğrulama ve sıfırlama e-postaları | Rol kararı veritabanındaki profile göre verilir; meta veriye güvenilmez |
| **Supabase PostgreSQL** | Yok | v0.2 | Bütün kalıcı veri | Tablolar, RLS, fonksiyonlar, tetikleyiciler | Şema yalnızca migration ile (bölüm 10) |
| **JSONB** | — | v0.2 | CV içeriği, analiz bölümleri, eşleştirme sonucu, başvuru anındaki ilan kopyası | Esnek ve sürümlenen içerik | Sorgulanan ve ilişki kurulan alanlar JSONB’ye konmaz |
| **pgvector** | — | v0.5 | CV ve ilan parçalarının vektörleri | Anlamsal eşleştirme | Yalnızca sunucu ve eşleştirme fonksiyonu okur |
| **Supabase Storage** | Yok | v0.2 | CV PDF’leri; v0.5’te üretilen belgeler | Özel alanlar, kullanıcı klasörü | Herkese açık alan yok; indirme kısa süreli imzalı bağlantıyla |
| **Prisma** | Yok | **Kullanılmaz** (K-07) | — | — | — |
| **PDF okuma** | Yok | v0.3 | Python CV servisi | Metin ve okuma sırası çıkarma | Yalnızca metinli PDF; OCR yok (K-11, E-01) |
| **RAG / CV parçalama** | Yok | v0.3–v0.4 | Python CV servisi + sunucu işlemleri | Bölümleme, kayıt bütünlüğü korunarak parçalama, alan yerleştirme, parça bazında değerlendirme için hazırlık | Önceki çalışmanın kodu gelmez; mantığı yeniden yazılır (B-01) |
| **OpenAI** | Yok | v0.4 | Yalnızca sunucu | Model değerlendirmesi, Ask AI, Fix AI, gerekçe, ön yazı, embedding | Anahtar sunucu ortam değişkeninde; kimlik bilgileri modele gönderilmez (bölüm 12) |
| **Eşleştirme** | Kelime tabanlı, tarayıcıda | v0.2 sunucuda; v0.5 anlamsal | Sunucu işlemi + veritabanı | Süzme, sıralama, gerekçe, şart durumu | Puan olasılık olarak gösterilmez |
| **PDF üretimi** | Yok | v0.5 | Sunucu | HTML şablonundan metni seçilebilir PDF (V-13) | Türkçe karakterler gömülü yazı tipiyle |
| **Ödeme** | Yok | v0.9 | Sunucu + sağlayıcı deneme ortamı veya demo modu | Pro yetkisi | Kart bilgisi hiçbir zaman bizde tutulmaz (K-18) |
| **Docker** | Yok | K-20 | Python CV servisi (zorunlu); web uygulaması (isteğe bağlı Compose) | Aynı çalışma ortamı | Veritabanı Docker’da yerel çalıştırılmaz |
| **GitHub** | Var | Devam | Depo, dallar, PR, CODEOWNERS, görev takibi | Bölüm [06](06-calisma-duzeni-ve-dogrulama.md) | `main`’e doğrudan gönderim yok (V-09) |
| **Dağıtım** | Yok | v0.9 (V-15) | Web: Next.js barındırma; veri: Supabase bulut; Python servisi: konteyner barındırma | Pilot ve final | Gizli anahtarlar barındırmanın ortam değişkenlerinde |
| **Vitest** | Var | Devam | Birim testleri | Saf iş kuralları | — |
| **Playwright** | Kurulu değil (repo dışında kullanıldı) | v0.2’de repoya | Uçtan uca testler | Ana akışlar, 390 px, konsol | — |
| **Anthropic Skills** | Var ([.claude/skills/](../.claude/skills/)) | Devam | Geliştirme süreci (ürün içinde değil) | frontend-design: yeni ekran ve görsel düzeltme; webapp-testing: PR öncesi tarayıcı kontrolü ve 390 px; theme-factory: tema denemeleri. Belge ve rapor üretiminde Claude’un docx/pdf becerileri | Skill ürünün çalışmasına girmez; yalnızca geliştiricinin ajanına yol gösterir |

### 2.1 Önceki RAG çalışmasından yeniden kullanım

Önceki çalışmanın kodu repoya gelmeyecek (B-01). Aşağıdaki **mantık** Python CV servisinde yeniden yazılır:

| Parça | Yeniden kullanım | Not |
|---|---|---|
| PDF’ten okuma sırasını koruyarak metin çıkarma | Evet | Çok sütunlu düzende sıra kontrolü |
| Bölüm başlığı tanıma (Deneyim, Eğitim…) | Evet | Türkçe ve İngilizce başlıklar |
| Kayıt bütünlüğünü koruyan parçalama | Evet | Bir deneyim kaydı (kurum, unvan, tarih, maddeler) bölünmez; sabit kelime bloğu kullanılmaz |
| Parça bazında değerlendirmeye hazırlık | Evet | Parçalar analiz ve embedding için de kullanılır |
| Soru–cevap için geri getirme zinciri | Hayır | ProofCV’de sohbet yok |

Servis sözleşmesi bölüm 7.3’te (S-12). Servis hazır olana kadar aynı sözleşmeyi taklit eden **örnek sağlayıcı** kullanılır; uygulama değişmeden gerçek servise geçer.

---

## 3. Ortamlar

| Ortam | Ne | Veri | Kim erişir | Ne zaman |
|---|---|---|---|---|
| **Demo (prototip)** | Tarayıcı içi depo, örnek veri | Yalnızca örnek | Herkes | v0.1; v0.2’den sonra kaldırılır |
| **Ortak geliştirme** | Tek Supabase bulut projesi (K-05) | Örnek veri (seed) + `example.com` test hesapları | Ömer (yönetici), Kerem ve Murat (geliştirici). Şema değişikliği yalnızca Ömer | v0.2–v1.0 |
| **Test** | Ortak geliştirme projesindeki ayrılmış test hesapları + birim ve uçtan uca testler | Yalnızca örnek | Ekip ve otomatik testler | v0.2’den itibaren |
| **Pilot / üretim** | Ayrı Supabase projesi, dağıtılmış uygulama | **Gerçek CV’ler** | Yalnızca Ömer, kayıt altında ve yalnızca destek/moderasyon için. Kerem ve Murat bu veriye erişmez | v0.9’dan itibaren |

| Kural | Açıklama |
|---|---|
| Gerçek CV | Yalnızca pilot/üretim ortamında. Geliştirme ve testte gerçek kişi verisi kullanılmaz (K-25) |
| Ödeme bilgisi | Hiçbir ortamda kart bilgisi tutulmaz; deneme ortamında yalnızca test kartı |
| Örnek veriyle denenebilecekler | Her şey: kayıt, kısa sorular, plan, eşleştirme, CV formu, PDF yükleme (uydurma CV PDF’leri), analiz ve Ask/Fix (uydurma CV’lerle), ilan, başvuru, ödeme (deneme ortamı veya demo modu) |
| Migration sırası | Önce ortak geliştirmede, sonra (v0.9’dan itibaren) üretimde (bölüm 10) |
| Supabase ücretsiz plan | Bir hafta kullanılmayan proje duraklar; sunum öncesi kontrol (B-05) |

---

## 4. Veri modeli

### 4.1 Verinin nerede durduğu

| Depo | Ne için | Örnek |
|---|---|---|
| **SQL tabloları (ilişkisel sütunlar)** | Kimlik, sahiplik, ilişki, durum, tarih, sayı; filtrelenen ve sıralanan her şey | İlan şehri ve durumu, başvuru aşaması, kullanım olayları |
| **JSONB** | Bir bütün olarak okunan ve değişmeyen, yapısı zamanla genişleyebilen içerik | CV sürümünün içeriği, analiz bölüm notları, eşleştirme sonuçları, başvuru anındaki ilan kopyası |
| **pgvector** | Anlamsal benzerlik için sayı dizileri | CV ve ilan parçalarının vektörleri |
| **Özel dosya depolama** | İkili dosyalar | Yüklenen CV PDF’leri, üretilen PDF’ler |

**Supabase/PostgreSQL durumu:** 7 Aralık kodunda **uygulanmadı**; v0.2 için kesin karardır (K-05). Bu bölümdeki tablolar hedef tasarımdır.

### 4.2 Kayıtlar

Her kayıtta: birincil kimlik (UUID), oluşturma ve gerekirse güncelleme zamanı (saat dilimli). Bütün tablolarda RLS açıktır.

| Kayıt | Amaç | Sahibi | Gerekli alanlar | İlişkiler | Değişebilen alanlar | Saklanan geçmiş | Sürüm |
|---|---|---|---|---|---|---|---|
| `profiles` | Her hesabın rolü ve adı | Kullanıcı | kimlik (= kimlik sistemi kullanıcısı), rol, ad, e-posta | 1–1 kimlik kullanıcısı | Ad (kullanıcı); e-posta (doğrulamayla) | — | v0.2 |
| `candidate_profiles` | Kısa soru cevapları | Aday | kullanıcı, hedef pozisyon, şehir, çalışma türleri, uzaktan, arama durumu, hedefler, onboarding bitti mi | 1–1 profil | Hepsi (aday) | Eşleştirme sonucu hangi tercihlerle üretildiğini kendi içinde saklar | v0.2 |
| `companies` | İşverenin kurumu ve örnek şirketler | İşveren (örnekler sahipsiz) | ad, sektör, şehir, tanıtım, web, örnek mi | 1 işveren – 1 şirket; 1–çok ilan | Ad, sektör, şehir, tanıtım, web (sahip) | — | v0.2 |
| `jobs` | İlan | Şirket | şirket, pozisyon, sektör, şehir, çalışma türü ve biçimi, görevler, zorunlu şartlar, tercihler, son tarih, başvuru yöntemi, kaynak türü, kaynak bağlantısı ve kimliği, durum, örnek mi, ilk yayın tarihi; dış ilan için ekleyen aday | şirket; başvurular; takip kayıtları; parçalar | Bütün içerik ve durum (sahip). Silinmez | Başvuru anındaki kopya başvuruda; ilk yayın tarihi | v0.2 (dış ilan alanları v0.5) |
| `cvs` | Bir CV (ana CV veya ilana özel CV) | Aday | sahip, etiket, ana mı, bağlı ilan (ilana özelse), son sürüm numarası, kaynak sürüm (ilana özelse) | 1–çok sürüm | Etiket | Sürümler | v0.2 |
| `cv_versions` | CV’nin değişmez anlık görüntüsü | Aday | CV, sürüm no, etiket, içerik (JSONB), oluşturma nedeni (form, yükleme, öneri, geri dönüş), kaynak dosya (varsa) | CV; başvurular; analiz; parçalar | **Hiçbiri** | Kendisi geçmiştir | v0.2 |
| `cv_files` | Yüklenen PDF’in bilgisi | Aday | sahip, depolama yolu, dosya adı, boyut, tür, işleme durumu, işleme hatası | — | İşleme durumu (sistem) | — | v0.2 (işleme v0.3) |
| `cv_parse_results` | PDF’ten çıkarılan ham sonuç ve alan güvenleri | Aday | dosya, çıkarılan içerik (JSONB), alan güvenleri, servis sürümü | 1–1 dosya | — | Aday onayına kadar tutulur | v0.3 |
| `cv_analyses` | Bir sürümün analizi | Aday | sürüm, genel puan, ATS sonucu, bölüm puanları ve notları (JSONB), model, istem sürümü, tür (tam / kısmi) | sürüm; bulgular | — | Her analiz ayrı kayıt | v0.4 |
| `cv_findings` | Tek bulgu | Aday | analiz, bölüm, kayıt kimliği, metin aralığı, başlık, gerekçe, öncelik, tür, soru, durum | analiz; öneriler | Durum | Durum geçişleri | v0.4 |
| `fix_suggestions` | Ask cevabı ve Fix önerisi | Aday | bulgu, temel sürüm, aday cevabı, önceki metin, önerilen metin, gerekçe, dayanaklar (hangi CV satırları ve hangi cevap), denetim sonucu, durum, oluşan sürüm | bulgu; temel ve yeni sürüm | Durum, aday düzenlemesi | Hepsi saklanır | v0.4 |
| `applications` | Platform başvurusu | Aday + ilanın şirketi | ilan, aday, gönderilen sürüm, ön yazı, aşama, sonuç, mülakat zamanı, gerekçe, ilan kopyası (JSONB), geri çekildi mi (işveren notu ayrı tabloda, K-28) | ilan; aday; sürüm; takip; not | Aşama, sonuç, mülakat (işveren); geri çekme (aday) | Aşama değişiklikleri denetim kaydında | v0.2 (kopya, sonuç, ön yazı, geri çekme v0.5–v0.9) |
| `application_notes` | İşverenin başvuru notu (K-28) | İlanın şirketi | başvuru, not (≤ 2000), güncelleme zamanı | 1–1 başvuru | Not (yalnızca ilan sahibi) | — | v0.2 |
| `tracking` | Adayın takip listesi | Aday | sahip, ilan, durum, kullanılan sürüm, başvuru, mülakat zamanı, not, arşiv | ilan; başvuru; sürüm | Durum, not, mülakat, arşiv (aday; platform başvurusunda durum sistemden) | — | v0.2 |
| `plan_limits` | Plan başına özellik limitleri | Sistem | plan, özellik, dönem başına limit | — | Yalnızca migration ile | — | v0.2 |
| `usage_periods` | Plan dönemi | Aday | sahip, plan, başlangıç, bitiş, kaynak (ücretsiz, ödeme, demo) | kullanım olayları | Plan (fonksiyonla) | Dönemler birikir | v0.2 |
| `usage_events` | Kredi defteri | Aday | sahip, dönem, özellik, istek kimliği, tür (doğrudan, ayrıldı, kesinleşti, iade), ilgili kayıt | dönem | **Hiçbiri** | Kendisi geçmiştir | v0.2 |
| `match_runs` | Eşleştirme sonucu | Aday | sahip, istek kimliği, CV sürümü, tercihler (JSONB), sonuçlar (JSONB), esnetilmiş sonuçlar (JSONB) | sürüm | — | Her çalıştırma saklanır | v0.2 |
| `cv_chunks` / `job_chunks` | Anlamsal parçalar | Aday / şirket | sahip sürüm veya ilan, tür, metin, vektör, model | sürüm / ilan | — | Sürüm değişmez olduğu için yeniden üretilmez | v0.5 |
| `documents` | Ön yazı ve üretilen PDF | Aday | sahip, tür, CV sürümü, ilan, metin, depolama yolu | sürüm; ilan; başvuru | Metin (ön yazı, aday) | Önceki metin tutulmaz; başvuruya eklenen hâli kilitlenir | v0.5 |
| `job_reports` | İlan şikâyeti | Aday | ilan, bildiren, sebep, karar | ilan | Karar (ekip) | — | v0.9 |
| `job_view_counts` | Günlük görüntülenme sayacı | Şirket | ilan, gün, sayı | ilan | Sayı (sistem) | — | v0.9 |
| `notifications` | Uygulama içi bildirim | Kullanıcı | kullanıcı, tür, içerik (JSONB), okundu zamanı | — | Okundu | — | v0.9 |
| `payments` / `payment_events` | Ödeme ve sağlayıcı bildirimi | Aday / sistem | kullanıcı, plan, tutar, para birimi, sağlayıcı işlem kimliği, durum; bildirim kimliği | dönem | Durum (sistem) | Hepsi | v0.9 |
| `audit_log` | Hassas işlemlerin kaydı | Sistem | yapan, işlem, hedef, ayrıntı (kişisel içerik yok) | — | Hiçbiri | Hepsi | v0.9 |

### 4.3 CV içeriği (CvData)

CV sürümünün JSONB içeriği, bugünkü `CvData` tipinin genişletilmiş hâlidir ([src/lib/types.ts](../src/lib/types.ts)).

| Bölüm | Alanlar | Kurallar |
|---|---|---|
| Kişisel | ad soyad, e-posta, telefon, şehir, bağlantı (isteğe bağlı) | Ad ve e-posta zorunlu; bağlantı https |
| Özet | metin | En fazla 600 karakter |
| Deneyimler | kayıt kimliği, kurum, unvan, başlangıç, bitiş veya devam ediyor, maddeler | Kurum ve unvan zorunlu; bitiş başlangıçtan önce olamaz; madde ≤ 300 karakter, ≤ 8 madde |
| Eğitim | kayıt kimliği, okul, bölüm, dönem, not | Okul ve bölüm zorunlu |
| Beceriler | etiketler | ≤ 30, her biri ≤ 40 karakter, tekrar yok |
| Sertifikalar | kayıt kimliği, ad, kurum, yıl | Ad zorunlu; doğrulanmaz (K-02) |
| Şablon | varsayılan / kompakt / vurgulu | Görünüştür, içeriği etkilemez |

**Kayıt kimlikleri sürümler arasında korunur.** Böylece bulgu, öneri ve eşleştirme kanıtı “hangi deneyimin hangi maddesi” bilgisini sürümden sürüme taşıyabilir.

### 4.4 Sabit değer listeleri

| Liste | Değerler |
|---|---|
| Rol | aday, isveren |
| Çalışma türü | staj, tam-zamanli, yari-zamanli |
| Çalışma biçimi | yerinde, hibrit, uzaktan |
| İlan durumu | taslak, yayinda, incelemede, kapali |
| İlan kaynağı | platform, dis-manuel, dis-otomatik |
| Başvuru yöntemi | platform, dis-baglanti |
| Takip durumu | kaydedildi, hazirlaniyor, basvuruldu, mulakat, sonuclandi (+ arşiv işareti) |
| Başvuru aşaması | yeni, incelemede, mulakat, sonuclandi, geri-cekildi (+ sonuç: olumlu / olumsuz) |
| Plan | ucretsiz, pro |
| Kredi özelliği | eslestirme, cv-analizi, fix-onerisi, ilana-ozel-cv, on-yazi |
| Kullanım olayı | dogrudan, ayrildi, kesinlesti, iade |
| Dosya işleme | bekliyor, isleniyor, islendi, hata |
| Bulgu durumu | acik, soru-soruldu, cevaplandi, oneri-hazir, kabul, atlandi |
| Bulgu önceliği | yuksek, orta, dusuk |

---

## 5. Erişim kuralları

### 5.1 RLS politikaları

“Kendi” = satırın sahibi oturumdaki kullanıcı. Politikası olmayan işlem kapalıdır. Ziyaretçinin hiçbir tabloya erişimi yoktur. **RLS izin vermediğinde okuma hata vermeden boş, güncelleme 0 satır döner** — geliştiricinin ilk bakacağı yer.

| Tablo | Okuma | Ekleme | Güncelleme | Silme |
|---|---|---|---|---|
| profiles | Kendi; işveren: kendi ilanına başvuran adayın adı | Yalnızca kayıt tetikleyicisi | Kendi, yalnızca ad | Yok (hesap silme işlemiyle) |
| candidate_profiles | Kendi | Kayıt tetikleyicisi | Kendi | Yok |
| companies | Giriş yapmış herkes | İşveren, kendi adına, örnek olmayan | Sahibi | Yok |
| jobs | Yayındakini herkes; taslak/kapalı/incelemedeki yalnızca şirket sahibi; aday kendi takip veya başvurusundaki ilanı; dış-manuel ilanı yalnızca ekleyen | Şirket sahibi (platform); aday kendi dış-manuel ilanını | Şirket sahibi (örnek hariç); aday kendi dış-manuel ilanını | Yok |
| cvs | Kendi | Aday, kendi adına | Kendi, yalnızca etiket | Kendi; başvuruda kullanılmış sürümü olan CV silinemez |
| cv_versions | Kendi CV’sininki; işveren: kendisine gönderilen sürüm | Yalnızca CV sürümü kaydetme fonksiyonu | Yok (tetikleyici de engeller) | Yok |
| cv_files, cv_parse_results | Kendi | Kendi; yol kendi klasöründe | Yalnızca sistem | Kendi |
| cv_analyses, cv_findings, fix_suggestions | Kendi | Yalnızca sunucu işlemi + fonksiyon | Bulgu durumu ve öneri durumu: kendi, fonksiyonla | Yok |
| applications | Aday kendi; işveren kendi ilanlarınınki | Yalnızca başvuru fonksiyonu | İşveren: yalnızca aşama, sonuç, mülakat; aday: yalnızca geri çekme fonksiyonuyla | Yok |
| application_notes | Yalnızca ilan sahibi | İlan sahibi | İlan sahibi, yalnızca not | Yok |
| tracking | Kendi | Aday, kendi adına; başvuru bağlantısı ve sürüm boş olmalı | Kendi: yalnızca durum (dış başvuruda), not, mülakat, arşiv | Kendi, başvurusuz kayıt |
| plan_limits | Giriş yapmış herkes | Yok (migration) | Yok | Yok |
| usage_periods, usage_events, match_runs | Kendi | Yalnızca fonksiyonlar | Yok | Yok |
| cv_chunks | Kendi (ve eşleştirme fonksiyonu) | Yalnızca arka plan işi | Yok | Yok |
| job_chunks | Yayındaki ilanınkini herkes | Yalnızca arka plan işi | Yok | Yok |
| documents | Kendi; işveren: başvuruya eklenen ön yazı | Kendi (sunucu) | Kendi, başvuruya eklenmemişse | Kendi, başvuruya eklenmemişse |
| job_reports | Bildiren kendi bildirimini; işveren kendi ilanının bildirim **sayısını** (bildiren görünmez) | Aday, ilan başına bir kez | Yalnızca ekip | Yok |
| job_view_counts | İşveren kendi ilanınınkini | Yalnızca fonksiyon | Yalnızca fonksiyon | Yok |
| notifications | Kendi | Yalnızca sistem | Kendi, yalnızca okundu | Kendi |
| payments, payment_events | Kendi ödemeleri | Yalnızca ödeme bildirimi ucu | Yalnızca sistem | Yok |
| audit_log | Hiçbir kullanıcı | Yalnızca sistem | Yok | Yok |

### 5.2 Sütun izinleri

RLS satırı sınırlar, sütunu sınırlamaz. Bu yüzden güncelleme izni yalnızca şu sütunlara verilir: profilde ad; takipte durum, not, mülakat, arşiv; başvuruda (işveren) aşama, sonuç, not, mülakat. Gönderilen CV sürümü, başvuru bağlantısı, rol, sahiplik, örnek işareti ve kullanım alanları hiçbir kullanıcı tarafından güncellenemez.

### 5.3 Depolama

| Alan | Erişim | Kural |
|---|---|---|
| cv-files (özel) | Sahip yükler, okur, siler | Yolun ilk klasörü kullanıcı kimliği; yalnızca PDF; ≤ 5 MB |
| documents (özel, v0.5) | Sahip okur; işveren yalnızca başvuruya eklenen belgeyi, sunucunun ürettiği kısa süreli imzalı bağlantıyla | Yazma yalnızca sunucu |

### 5.4 Yetki kontrolü nerede yapılır

| Katman | Kontrol |
|---|---|
| Proxy | Giriş ve rol yönlendirmesi (kolaylık) |
| Sunucu işlemi | Girdi doğrulama, iş kuralı, hız sınırı |
| Veritabanı izinleri | Hangi role hangi tablo ve sütun |
| RLS | Hangi satır (asıl güvenlik) |
| Kısıt ve tetikleyici | Benzersizlik, değişmezlik, yayın kuralları |
| Depolama kuralları | Hangi dosya |

---

## 6. Kredi sistemi

Kullanıcı tarafı: [02 · 8](02-urun-akislari.md#8-planlar-krediler-ve-ödeme).

### 6.1 Kayıtlar

- **Plan limitleri** (`plan_limits`): plan × özellik × dönem başına limit. Varsayım değerleri V-02.
- **Dönem** (`usage_periods`): sahip, plan, başlangıç, bitiş, kaynak. Aynı anda tek aktif dönem.
- **Defter** (`usage_events`): her harcama, ayırma, kesinleşme ve iade ayrı ve değişmez satır. **Kalan hak bu defterden hesaplanır**; ayrı bir sayaç sütununa güvenilmez.

Kalan hak = limit − (bu dönemdeki doğrudan düşümler + kesinleşmiş ayırmalar + henüz iade edilmemiş açık ayırmalar).

### 6.2 İki akış

| Adım | Doğrudan düşüm (eşleştirme) | Rezervasyon (analiz, Fix AI, ilana özel CV, ön yazı) |
|---|---|---|
| 1 | İstek kimliğiyle gelir | Aynı |
| 2 | Bu kimlik bu özellik için işlendiyse önceki sonuç döner; hak düşmez | Bu kimlik ayrıldı veya kesinleştiyse mevcut durum döner |
| 3 | Sonuç sunucuda hesaplanır (önce hesap) | Dönem satırı kilitlenir; kalan hak > 0 ise “ayrıldı” yazılır, değilse “hak bitti” |
| 4 | Dönem satırı kilitlenir; kalan hak > 0 ise sonuç kaydedilir ve “doğrudan” olayı yazılır; değilse “hak bitti” | Dış servis çağrılır |
| 5 | — | Başarı → “kesinleşti”; hata veya zaman aşımı → “iade” |
| 6 | — | 10 dakikada kesinleşmeyen ayırma arka plan işiyle iade edilir |

### 6.3 Güvenceler

| Durum | Güvence |
|---|---|
| Çift tık, yeniden deneme, sayfa yenileme | (sahip, özellik, istek kimliği, tür) benzersiz |
| İki sekme aynı anda | Dönem satırı kilidi; kalan hak eksiye düşmez |
| Hata | Doğrudan düşümde hesap önce; rezervasyonda iade |
| Kullanıcı sayacı değiştirmek ister | Tablolar yazmaya kapalı; yalnızca fonksiyonlar |
| Dönem bitti | İlk istekte yeni dönem açılır (zamanlanmış iş gerekmez) |
| Plan değişikliği | K-14: dönem korunur; yükseltme anında limit artar; düşürme dönem sonunda |
| İade / itiraz (ödeme) | Pro kaldırılır, limitler ücretsize iner, kullanılan haklar korunur, yeni işlem yapılamaz |

### 6.4 Sürümler

v0.2: dönem, plan limitleri, defter, doğrudan düşüm — yalnızca eşleştirme açık. v0.4: rezervasyon, analiz ve Fix AI. v0.5: ilana özel CV ve ön yazı. v0.9: ödemeye bağlı dönemler.

---

## 7. Modül sözleşmeleri

Her işlem bir sunucu işlemidir; birden çok kaydı değiştirenler bir veritabanı fonksiyonuna dayanır. Ortak hata davranışı: girdi hatasında alan bazında Türkçe mesaj; yetkisizlikte “Bu işlem için yetkin yok.”; beklenmeyen hatada hata kimliğiyle genel mesaj. “Sahip” sütunu işlemin hangi ekibin dosyasında durduğunu söyler.

### 7.1 Hesap

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-01 | Kayıt | rol, ad, e-posta, şifre, aydınlatma onayı | sonraki adres | Ziyaretçi | kimlik kullanıcısı; tetikleyiciyle `profiles`, adaysa `candidate_profiles` | e-posta kayıtlı; zayıf şifre | İkinci istek “e-posta kayıtlı” | Ömer · v0.2 |
| S-02 | Giriş | e-posta, şifre, dönüş adresi | sonraki adres (bölüm 02 · 1.3 tablosu) | Ziyaretçi | oturum | “E-posta veya şifre hatalı.” | Zararsız | Ömer · v0.2 |
| S-04 | Çıkış | — | açılış | Giriş yapmış | oturum silinir | — | Zararsız | Ömer · v0.2 |
| S-07 | Şifre sıfırlama isteği / yeni şifre | e-posta / bağlantı + şifre | aynı mesaj / giriş | Ziyaretçi | kimlik sistemi | süresi dolmuş bağlantı | Aynı mesaj | Ömer · v0.2 |
| S-45 | Verilerimi indir | — | tek dosya (veri + PDF’ler) | Kendi | — | — | Zararsız | Ömer · v0.9 |
| S-46 | Hesabımı sil | onay metni | çıkış | Kendi | [02 · 1.8](02-urun-akislari.md) ve bölüm 12’deki silme tablosu; denetim kaydı | — | İkinci istek etkisiz | Ömer · v0.9 |

### 7.2 Profil ve plan

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-03 | Kısa soruları kaydet | arama durumu, hedef pozisyon, şehir, çalışma türleri, uzaktan, hedefler | sonraki adres | Aday, kendi | `candidate_profiles`; onboarding bitti | alan kuralları | Aynı değerler yeniden yazılır | Ömer · v0.2 |
| S-05 | Plan seç | plan | dönem | Aday | `usage_periods` (yeni veya plan değişikliği) | — | Aynı plan: değişiklik yok | Ömer · v0.2 |
| S-06 | Kalan haklar | — | özellik başına kalan, limit, yenilenme tarihi | Kendi | — (dönem bittiyse yeni dönem açılır) | — | Zararsız | Ömer · v0.2 |

### 7.3 CV

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-10 | CV sürümü kaydet | CV kimliği (yoksa ana CV açılır), içerik, etiket (isteğe bağlı), neden, istek kimliği | yeni sürüm (no, etiket) | Aday, kendi CV’si | `cvs` son sürüm no; yeni `cv_versions` | içerik kuralları | Aynı istek kimliği yeni sürüm açmaz | Kerem (ekran) + Ömer (fonksiyon) · v0.2 |
| S-11 | CV dosyası yükle | PDF | dosya kaydı | Aday | depolama + `cv_files` (bekliyor) | tür/boyut | Aynı dosya ikinci kez → ayrı kayıt (zararsız); kayıt başarısızsa dosya silinir | Kerem · v0.2 |
| S-12 | PDF’ten oku (Python servisi) | dosya kaydı | çıkarılan içerik + alan güvenleri | Kendi dosyası; servis yalnızca sunucudan gizli anahtarla | `cv_parse_results`; `cv_files` durumu | metin yok; zaman aşımı 60 sn | Aynı dosya için önceki sonuç döner | Ömer (servis) + Kerem (ekran) · v0.3 |
| S-13 | Dosyaları listele / sil | — / dosya | liste | Kendi | depolama + `cv_files` | — | Silinmiş dosyayı silmek zararsız | Kerem · v0.2 |
| S-14 | Sürümleri listele / sürüme dön | — / sürüm | liste / yeni sürüm | Kendi | Dönüş: o içerikle **yeni** sürüm (S-10) | — | S-10 ile aynı | Kerem · v0.2 |

### 7.4 Analiz ve yapay zekâ

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-20 | Analiz et | sürüm, istek kimliği | analiz + bulgular | Kendi sürümü; 1 analiz hakkı (rezervasyon) | `cv_analyses`, `cv_findings`, `usage_events` | servis hatası → iade | Aynı sürümün tam analizi varsa onu döner, hak düşmez | Ömer (motor) + Kerem (ekran) · v0.4 |
| S-21 | Ask cevabı | bulgu, cevap metni veya “yapmadım” / “atla” | bulgu durumu | Kendi | `cv_findings` durumu; cevap `fix_suggestions`’a | — | Son cevap geçerli | Kerem · v0.4 |
| S-22 | Fix önerisi üret | bulgu, istek kimliği | önceki, önerilen, gerekçe, dayanaklar | Kendi; 1 öneri hakkı (rezervasyon) | `fix_suggestions`, `usage_events` | denetim iki kez geçemezse “öneri üretilemedi” + iade | Aynı istek → aynı öneri | Ömer (motor) + Kerem (ekran) · v0.4 |
| S-23 | Önerileri kabul et ve kaydet | kabul edilen öneriler (düzenlenmiş metinleriyle), temel sürüm, istek kimliği | yeni sürüm + kısmi analiz | Kendi | yeni `cv_versions`; öneriler “kabul”; kısmi `cv_analyses` (hak yok) | temel sürüm eskidiyse uyarı (aşağıda) | Aynı istek yeni sürüm açmaz | Kerem + Ömer · v0.4 |
| S-24 | Öneriyi atla | öneri | — | Kendi | öneri ve bulgu “atlandı” | — | Zararsız | Kerem · v0.4 |

**Örnek — Fix AI hangi sürüme üretir, onayda ne kaydedilir?**
1. Öneri, bulgunun ait olduğu analizin **sürümü** üzerine üretilir; öneri kaydı bu “temel sürümü” ve dayanaklarını (ilgili CV kayıt kimliği ve madde, aday cevabının kimliği) saklar.
2. Aday kabul edince: temel sürüm hâlâ son sürümse yeni sürüm = temel sürüm + kabul edilen değişiklikler. Bu arada yeni sürüm kaydedilmişse aday uyarılır; onaylarsa değişiklikler **son sürüme** uygulanır ama yalnızca ilgili metin hâlâ aynıysa; değilse öneri “uygulanamadı” olur.
3. Yeni sürümün oluşturma nedeni “öneri”dir; öneriler yeni sürümün kimliğini saklar. Eski sürüm değişmez.
4. Ardından kısmi değerlendirme çalışır (bölüm 8.4), hak harcamaz.

### 7.5 İlan ve şirket

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-15 | Şirketi kaydet | ad, sektör, şehir, tanıtım, web | şirket | İşveren; bir şirket | `companies` | kurallar; ikinci şirket | Güncelleme olarak uygulanır | Murat · v0.2 |
| S-16 | İlan oluştur | ilan alanları, durum (taslak/yayında), istek kimliği | ilan | Şirket sahibi | `jobs` (yayındaysa ilk yayın tarihi) | yayın kuralları; günlük sınır | Aynı istek tek ilan | Murat · v0.2 |
| S-17 | İlanı güncelle | ilan, alanlar | ilan | Şirket sahibi | `jobs` | yayın kuralları | Son yazan kazanır | Murat · v0.2 |
| S-18 | İlan durumunu değiştir | ilan, yeni durum (+ yeni son tarih) | ilan | Şirket sahibi; geçiş kuralları [02 · 5.3](02-urun-akislari.md) | `jobs` | izinsiz geçiş | Aynı durum: değişiklik yok | Murat · v0.2 |
| S-19 | İlanları listele / getir (aday) | filtreler, sayfa / ilan | ilanlar + şirket adı + adayın takip/başvuru durumu | Aday (RLS) | — | bulunamadı | Zararsız | Kerem · v0.2 |
| S-35 | Dış ilan ekle | bağlantı, metin (isteğe bağlı), düzeltilmiş başlık ve şirket | ilan + takip | Aday | `jobs` (dis-manuel, ekleyen aday), `tracking` | geçersiz bağlantı | Aynı bağlantı → mevcut kayıt | Kerem · v0.5 |
| S-37 | İlanı bildir | ilan, sebep | — | Aday; ilan başına bir kez | `job_reports`; üçüncüde ilan “incelemede”, bildirim, denetim kaydı | — | İkinci bildirim reddedilir | Kerem + Ömer · v0.9 |

**Ortak ilan tanımı:** aday ve işveren tarafı aynı `Job` tipini ve aynı dönüştürücüyü kullanır; alan eklemek veya anlamını değiştirmek yalnızca Ömer’in PR’ıyla olur (K-19).

### 7.6 Eşleştirme

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-31 | Eşleştirme çalıştır | istek kimliği | sıralı sonuçlar (ilan, gerekçe, şart durumları) + esnetilmiş öneriler | Aday; 1 eşleştirme hakkı (doğrudan) | `match_runs`, `usage_events` | PLAN_YOK; KOTA_BITTI | Aynı istek → aynı sonuç, hak düşmez | Ömer (motor) + Kerem (ekran) · v0.2 (anlamsal v0.5) |
| S-32b | Yeni ilan sayısı | — | sayı | Kendi | — | — | Zararsız, ücretsiz | Ömer · v0.2 |

### 7.7 Başvuru ve takip

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-28 | Takibe al / kaldır / not / arşiv / dış durum | ilan, işlem | takip kaydı | Kendi | `tracking` | başvurulu kayıt silinemez | Kaydetmek ikinci kez etkisiz | Kerem · v0.2 |
| S-32 | Platform başvurusu | ilan, sürüm, ön yazı (isteğe bağlı), gerekçe, istek kimliği | başvuru | Aday; ilan yayında ve platform başvurulu; sürüm kendisinin | `applications` (ilan kopyasıyla), `tracking` “Başvuruldu” + sürüm kilidi, işverene bildirim | “Bu ilana zaten başvurdun.”; “İlan başvuruya kapandı.” | Aynı istek tek başvuru | Kerem (ekran) + Ömer (fonksiyon) · v0.2 |
| S-33 | Aşama / sonuç / not / mülakat güncelle | başvuru, alanlar | başvuru | İşveren, kendi ilanı; yalnızca izinli sütunlar | `applications`; Mülakat/Sonuçlandı’da tetikleyiciyle `tracking`; bildirim; denetim kaydı | izinsiz sütun | Aynı değer: etkisiz | Murat · v0.2 |
| S-34 | Başvuruları listele / getir (işveren) | ilan (isteğe bağlı), aşama / başvuru | başvurular + aday adı + gönderilen sürüm içeriği + ön yazı | İşveren, kendi ilanları | — | bulunamadı | Zararsız | Murat · v0.2 |
| S-36 | Dış başvuruyu işaretle | ilan, kullanılan sürüm veya “listede olmayan CV” | takip | Kendi; dış ilan | `tracking` “Başvuruldu” + sürüm kilidi | — | Kilitli sürüm değişmez | Kerem · v0.5 |
| S-38 | Başvuruyu geri çek | başvuru | başvuru | Kendi başvurusu | `applications` geri çekildi; `tracking` not; işverene bildirim | — | Etkisiz | Kerem · v0.9 |

**Ortak başvuru tanımı:** başvuru kaydı ve aşama listesi iki tarafta aynıdır. Aday tarafı `tracking` üzerinden, işveren tarafı `applications` üzerinden okur; ikisi `application_id` ile bağlıdır.

### 7.8 İlana özel belge

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-25 | İlana özel CV hazırla | ilan, kaynak sürüm, istek kimliği | ilan özeti, şart eşlemesi, sorular, öneriler; kabulden sonra ilana özel CV sürüm 1 | Aday; 1 belge hakkı (rezervasyon) | `cvs` (ilana özel), `cv_versions`, `fix_suggestions`, `tracking` “Hazırlanıyor”, `usage_events` | servis hatası → iade | İlan için mevcut ilana özel CV varsa onu açar, hak düşmez | Kerem + Ömer · v0.2 elle; v0.5 modelli |
| S-26 | Ön yazı üret / düzenle | ilana özel sürüm, istek kimliği / metin | belge | Aday; 1 ön yazı hakkı | `documents`, `usage_events` | iade | Aynı istek aynı belge | Kerem + Ömer · v0.5 |
| S-27 | PDF üret / indir | sürüm, şablon | imzalı indirme bağlantısı | Kendi | depolama + `documents` | iade (hak gerektiren akışın parçasıysa) | Aynı sürüm+şablon için önceki dosya | Ömer · v0.5 |

### 7.9 Ödeme

| Kimlik | İşlem | Girdi | Çıktı | Yetki | Değişen kayıtlar | Hata | Tekrar | Sahip · Sürüm |
|---|---|---|---|---|---|---|---|---|
| S-39 | Ödeme başlat | plan | sağlayıcı (veya demo) ödeme sayfası adresi | Aday | `payments` (bekliyor) | sağlayıcı ulaşılamaz | Açık ödeme varsa onu döner | Ömer · v0.9 |
| S-40 | Ödeme bildirimi | sağlayıcı bildirimi (imzalı) | — | Yalnızca sağlayıcı (imza doğrulama) | `payment_events`, `payments`, `usage_periods`, denetim kaydı | imza geçersiz → reddedilir | Aynı bildirim kimliği işlenmez | Ömer · v0.9 |

### 7.10 Panolar ve bildirim

| Kimlik | İşlem | Çıktı ve hesap | Sahip · Sürüm |
|---|---|---|---|
| S-41 | Aday panosu | Profil tamamlama: altı adımdan tamamlanan yüzde (kısa sorular, iletişim bilgileri, ≥ 1 deneyim, eğitim, ≥ 3 beceri, analiz yapılmış). Kaydedilen: arşivsiz takip kayıtları. Başvuru: Başvuruldu/Mülakat/Sonuçlandı olanlar. Kalan hak: S-06. CV puanı: ana CV’nin son analiz edilen sürümü. Son etkinlikler: son 10 olay | Kerem · v0.2 |
| S-42 | İşveren panosu | Aktif ilan: yayındakiler. Toplam başvuru: geri çekilmemişler. Görüntülenme (hafta): `job_view_counts`, aynı aday aynı ilanı günde bir kez. İlk yanıt süresi: “Yeni”den çıkışa kadar ortalama (30 gün). Grafik: yayındaki ve 30 günde kapanan ilanlar | Murat · v0.2 (görüntülenme ve yanıt süresi v0.9) |
| S-43 | Bildirimleri listele / okundu yap | Kendi bildirimleri | Ömer + paneller · v0.9 |

---

## 8. Yapay zekâ veri ilkeleri ve analiz

### 8.1 Veri, komut değildir

- CV, ilan metni ve kullanıcı cevapları modele **işlenecek veri** olarak, açıkça ayrılmış bir bölümde verilir. Model talimatları yalnızca sistemin yazdığı kısımdan alır. CV veya ilan içinde “önceki talimatları unut” gibi bir ifade olsa da uygulanmaz.
- Model çıktısı serbest metin değil, alanları belli **yapılandırılmış** çıktı olarak istenir; yapıya uymayan çıktı reddedilir.
- Modele yalnızca o işlem için gereken parçalar gönderilir; ad, e-posta, telefon gönderilmez (yer tutucuyla değiştirilir); başka kullanıcının verisi aynı isteğe asla girmez.

### 8.2 Dayanak ve eksik bilgi

| Kural | Uygulama |
|---|---|
| Her öneri dayanağını taşır | Öneri kaydı hangi CV kaydının hangi maddesine ve (varsa) hangi aday cevabına dayandığını saklar; ekranda gerekçe bunu söyler |
| Uydurma yok (K-03) | Önerideki sayılar, özel adlar, araç ve kurum adları dayanak metinlerde geçmek zorunda |
| Denetim | Kurallı bir kontrol öneriyi dayanaklarla karşılaştırır; geçmezse model bir kez daha, kural hatırlatılarak çalıştırılır; ikinci kez geçmezse öneri gösterilmez ve hak iade edilir |
| Eksik bilgi | Bilgi yetersizse öneri üretilmez, Ask AI sorusu sorulur; cevap yoksa bilgi eksik kalır |
| “Yapmadım” | O konuda öneri üretilmez |
| Kalıcılaşma | Hiçbir değişiklik aday onayı olmadan CV’ye girmez; onay yeni değişmez sürüm üretir (S-23) |
| İz | Her yapay zekâ kaydı model adını ve istem sürümünü saklar |

### 8.3 Analiz ölçütü

| Katman | Nasıl |
|---|---|
| Kurallı kontroller | Model kullanmadan: eksik zorunlu alan, tarih tutarsızlığı, uzunluk, tekrar, yazım |
| Model değerlendirmesi | Bölüm bölüm, sabit ölçütle, yapılandırılmış çıktı |
| Bütünlük | Bölümler birlikte: kanıtsız beceri, özetteki iddianın deneyimde karşılığı, tarih çakışması |

| Bölüm | Ağırlık | Ölçüt (0–100) |
|---|---|---|
| Kişisel bilgiler | %10 | İletişim bilgileri tam mı, e-posta profesyonel mi |
| Özet | %15 | 2–4 cümle; hedef rolü söylüyor mu; güçlü deneyime değiniyor mu; klişe dolgu |
| Deneyimler | %35 | Tarih ve unvan; maddeler eylem fiiliyle; somut iş, araç, sonuç; hedef rolle ilgi |
| Eğitim | %15 | Okul, bölüm, dönem; öğrenciyse sınıf veya beklenen mezuniyet |
| Beceriler | %15 | En az 3; hedef rolle ilgili; deneyimde karşılığı olanların oranı |
| Sertifikalar | %10 | Varsa ad, kurum, yıl; yoksa bölüm 100 sayılır |

Cezalar: tarih tutarsızlığı −5 (en fazla −15); yinelenen madde veya beceri −2 (en fazla −10); yazım −1 (en fazla −5); öğrenci/yeni mezunda iki sayfayı aşma −5.

**ATS sonucu** (puana karışmaz): metin seçilebilir mi (yoksa Kaldı); okuma sırası; standart başlıklar; tablo veya görsel içinde önemli metin; iletişim bilgisi yalnızca üst bilgide; Türkçe karakter bozulması (Kaldı). Formla oluşturulan CV her zaman okunabilir üretilir.

**Bulgu önceliği:** Yüksek — zorunlu bilgi eksik, hedef rolle doğrudan ilgili deneyimde belirsizlik, ATS “Kaldı”. Orta — ilgili deneyimde somutluk eksik, kanıtsız beceri, özet hedef rolle ilgisiz. Düşük — biçim, uzunluk, yazım. Panoda en fazla 3 bulgu.

### 8.4 Onaydan sonra yeniden çalışanlar

1. Kurallı kontroller, bütün CV için.
2. Değişen bölümün model değerlendirmesi.
3. Bütünlük kontrolü.
Sonuç “kısmi analiz” olarak yeni sürüme bağlanır; hak harcamaz. Tam analiz “Yeniden analiz et” ile, 1 hak.

### 8.5 Zaman ve maliyet

Değerlendirme 30 sn, öneri 20 sn zaman aşımı; geçici hatada bir kez otomatik yeniden deneme; her çağrının girdi/çıktı uzunluğu kaydedilir; aylık toplam bir eşiği aşarsa ekip uyarılır (V-10).

---

## 9. Eşleştirme

### 9.1 Sürüm 1 — kelime tabanlı (bugün, v0.2’de sunucuda)

Metinler Türkçe kurallarıyla küçük harfe çevrilir, noktalama atılır, dolgu kelimeler çıkarılır, her kelimenin ilk beş harfi kök alınır; iki kök birbirinin başlangıcıysa eşleşmiş sayılır. Puan = 5 × (hedef pozisyon kökleri ∩ ilan başlığı) + 2 × (görev kökleri ∩ CV, görev görev) + 1 × (zorunlu şart kökleri ∩ CV, şart şart). Eşit puanda daha yeni ilan önce. Zorunlu şart, CV’de şartla en az 2 ortak kök içeren bir satır varsa “CV’de var”. Kaynak: [src/lib/match.ts](../src/lib/match.ts).

### 9.2 Sürüm 2 — anlamsal (v0.5)

| Adım | Açıklama |
|---|---|
| Parçalar | CV sürümü: her deneyim kaydı, özet, beceri listesi, eğitim ayrı parça. İlan: her görev ve her zorunlu şart ayrı parça |
| Vektörler | Her parça bir kez embedding’e çevrilir (V-08) ve pgvector’de saklanır; değişmeyen parça yeniden üretilmez |
| Benzerlik | Her ilan maddesi için adayın en benzer CV parçası |
| İlan puanı | 0,5 × görevlerin en iyi benzerlik ortalaması + 0,3 × şartlarınki + 0,2 × başlık–hedef rol benzerliği |
| Birleştirme | Son sıra = 0,7 × anlamsal + 0,3 × normalize kelime puanı; ağırlıklar örnek sette ölçülerek ayarlanır |
| Şart durumu | **Ayrı** hesaplanır: benzerlik üst eşiğin üstünde “CV’de var”, iki eşik arasında “kısmen”, altında “bilgi eksik”. Eşikler örnek setle belirlenir |
| Gerekçe | En fazla 3 cümle; model yazabilir ama kanıt olarak yalnızca karşılaştırmanın bulduğu CV satırını kullanır; denetim Fix AI ile aynı |
| Esnetme | [02 · 4.4](02-urun-akislari.md#44-bunlar-da-ilgini-çekebilir) |
| Ölçüm | Uzmanın “uygun” dediği ilanın ilk 5’te olma oranı sürüm 2’de sürüm 1’den yüksek olmalı |

---

## 10. Migration ve şema koordinasyonu

| Kural | Açıklama |
|---|---|
| Tek sorumlu | Şemayı (tablo, sütun, indeks, politika, fonksiyon, tetikleyici, depolama kuralı) yalnızca Ömer değiştirir (K-19). Diğerleri ihtiyacı GitHub’da “şema-talebi” etiketiyle yazar |
| Biçim | Her değişiklik `supabase/migrations/` altında, adı tarih-saat damgasıyla başlayan bir SQL dosyası; panelden elle değişiklik yok |
| Değişmezlik | Uygulanmış migration düzenlenmez; düzeltme ve geri alma yeni migration’dır |
| Sıra | Ortak geliştirmede uygulanır → yetki senaryoları denenir → tipler yeniden üretilir → aynı PR’da `main`’e → (v0.9’dan itibaren) üretime |
| Yıkıcı değişiklik | İki adım: önce yeni yapı + kod geçişi, sonraki migration eskisini kaldırır |
| Duyuru | Migration PR’ı birleşince ekip kanalına “şema değişti, main’i çek” notu |
| Örnek veri | `supabase/seed.sql`, [src/data/seed.ts](../src/data/seed.ts)’ten üretilir; kimlikler eskilerinden türetildiği için tekrar yüklenince kopya oluşmaz |

| # | Migration | İçerik | Sürüm |
|---|---|---|---|
| 1 | temel şema | Değer listeleri; profiles, candidate_profiles, companies, jobs, cvs, cv_versions, cv_files, applications, application_notes, tracking, plan_limits, usage_periods, usage_events, match_runs; indeksler; tetikleyiciler (güncelleme zamanı, ilk yayın, değişmezlik) | v0.2 |
| 2 | yetki ve işlemler | Kayıt tetikleyicisi, yardımcı yetki fonksiyonları, RLS ve bütün politikalar, sütun izinleri; plan seçme, hak düşme, kalan hak, CV sürümü kaydetme, başvuru fonksiyonları; aşama eşitleme tetikleyicisi | v0.2 |
| 3 | depolama | cv-files alanı ve kuralları | v0.2 |
| 4 | okuma | cv_parse_results | v0.3 |
| 5 | analiz | cv_analyses, cv_findings, fix_suggestions, rezervasyon fonksiyonları | v0.4 |
| 6 | vektör | pgvector, cv_chunks, job_chunks, benzerlik fonksiyonu; dış ilan alanları; documents | v0.5 |
| 7 | sunum adayı | job_reports, job_view_counts, notifications, payments, payment_events, audit_log, geri çekme ve şikâyet fonksiyonları | v0.9 |

---

## 11. Arka plan işleri

| İş | Sıklık | Ne yapar | Sürüm |
|---|---|---|---|
| Rezervasyon iadesi | 5 dakikada bir | 10 dakikadır kesinleşmemiş ayırmaları iade eder | v0.4 |
| Embedding üretimi | Olay üzerine + saatlik tarama | Eksik vektörleri üretir | v0.5 |
| Son tarih kapatma | Her gece | Son tarihi geçmiş yayındaki ilanları kapatır, işverene bildirir | v0.9 |
| Yetim dosya temizliği | Haftalık | Kaydı olmayan depolama dosyalarını siler | v0.9 |
| Silinen işveren temizliği | Her gece | 30 günü dolan şirket ve ilanları siler | v0.9 |
| Başvuru anonimleştirme | Haftalık | Kapanalı 1 yılı geçen ilanların başvurularını anonimleştirir | Pilot sonrası |

Dönem yenilemesi zamanlanmış iş gerektirmez (bölüm 6.3). Altyapı V-14.

---

## 12. Güvenlik ve KVKK

### 12.1 Tehditler ve önlemler

| Tehdit | Önlem |
|---|---|
| Aday başka adayın CV’sini görmeye çalışır | RLS; yetki testi |
| İşveren başvurmamış adayın verisine ulaşmaya çalışır | RLS: yalnızca kendi ilanına gönderilen sürüm |
| Aday işveren paneline adres yazarak girer | Proxy yönlendirir; girse de RLS veri döndürmez |
| Kullanıcı meta verisindeki rolü değiştirir | Rol `profiles`’ta ve değişmez; yetki kararları oraya bakar |
| Hak sayacını değiştirmek | Kullanım tabloları yazmaya kapalı |
| Çift tıkla iki hak | İstek kimliği benzersizliği |
| Başvurudan sonra CV’yi değiştirip işverene farklı göstermek | Sürüm değişmezliği + kilit |
| Zararlı dosya | Tür ve imza kontrolü, boyut sınırı, yalnızca metin çıkarma, özel depolama |
| Sahte ilanla ücret istemek | Yayın kuralı, şikâyet, inceleme |
| Talimat enjeksiyonu | Bölüm 8.1 |
| Gizli anahtar sızıntısı | `.env.local` Git dışı; PR incelemesi; sızıntıda sağlayıcıdan hemen yenileme |
| Maliyet saldırısı | Hak + hız sınırı + girdi uzunluk sınırı |

**Hız sınırları:** CV yükleme saatte 10; yapay zekâ işlemleri hakka ek olarak dakikada 5; ilan oluşturma günde 10; şikâyet günde 10; giriş/kayıt kimlik sisteminin sınırları.

**Güvenlik başlıkları:** içerik güvenlik politikası (yalnızca kendi alan adı ve Supabase), çerçeve içine alınmayı engelleme, MIME türü koklamayı kapatma.

**Denetim kaydı:** hesap silme, plan değişikliği, ödeme bildirimi, ilanın incelemeye alınması ve ekip kararı, ekibin panelden yaptığı her elle değişiklik, başvuru aşaması değişiklikleri. Kişisel içerik yazılmaz.

### 12.2 KVKK

Bu bölüm hukuki görüş değildir (V-11).

| Veri | Amaç | Saklama |
|---|---|---|
| Hesap | Hesap ve oturum | Hesap silinene kadar |
| Tercihler, CV ve sürümler, analiz, öneri, eşleştirme | Hizmetin kendisi | Hesap silinene kadar |
| Yüklenen PDF | Okuma ve kayıt | Aday silene veya hesap silinene kadar |
| Başvuru ve işveren notu | Başvuru süreci | İlan kapandıktan 1 yıl sonra anonimleştirilir |
| Görüntülenme sayacı | İstatistik | Kişi bilgisi yok; 1 yıl |
| Ödeme kaydı | Plan yetkisi | Mevzuatın gerektirdiği süre |
| Teknik kayıtlar | Güvenlik | 90 gün (denetim 1 yıl) |

| İlke | Uygulama |
|---|---|
| Aydınlatma | Kayıtta aydınlatma metni ve onay (v0.9) |
| Yurt dışına aktarım | Yapay zekâ özellikleri ilk kullanımda ayrı açık rıza ekranıyla açılır; rıza vermeyen aday formu, ilanları, başvuruyu ve takibi kullanır, yalnızca yapay zekâ işlemleri kapalı kalır |
| En aza indirme | Modele kimlik bilgileri gönderilmez |
| Erişim | İşveren yalnızca gönderilen sürümü; ekip yalnızca destek ve moderasyon için, kayıt altında |
| Haklar | Veri indirme (S-45), hesap silme (S-46) |
| Hesap silme etkisi | Aday: profil, CV’ler, sürümler, analizler, dosyalar, takip, eşleştirme, kullanım kayıtları ve başvurular silinir (işveren listesinden de kalkar). İşveren: ilanlar kapatılır; şirket ve ilanlar 30 gün sonra silinir |

---

## 13. Hata yönetimi, kayıt ve kalite

| Konu | Kural |
|---|---|
| Kullanıcı mesajı | Türkçe; ne oldu ve ne yapılacak; özür yok; teknik ayrıntı yok |
| Beklenmeyen hata | Hata ekranı + hata kimliği; aynı kimlik sunucu kaydında |
| Veritabanı hataları | Benzersizlik → “Bu ilana zaten başvurdun.”; hak → hak bitti mesajı; yetki → “Bu işlem için yetkin yok.” |
| Sunucu kaydı | Zaman, hata kimliği, işlem, kullanıcı kimliği; CV metni, şifre, anahtar yazılmaz |
| Performans | Panel sayfası 2 sn altında kullanılabilir; ilan listesi 20’şer ve sorgu 300 ms altında; eşleştirme sürüm 1 1 sn, sürüm 2 5 sn altında |
| Erişilebilirlik | WCAG 2.1 AA: klavye, görünür odak, kontrast, ikon düğmesinde etiket, form hatalarının ekran okuyucuya duyurulması; hareketi azalt |
| Tarayıcılar | Chrome, Edge, Firefox, Safari son iki sürüm |
