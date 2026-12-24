# 02 · Ürün akışları ve ekran davranışları

> **Bu belge neyi anlatır?** Aday, işveren ve yönetici için ilk girişten başvuru sonucuna kadar her ekranı ve işlemi: nereden gelinir, ne görülür, ne yapılır, hangi veri okunur veya değişir, kim erişebilir, hangi servis çağrılır, hata ve tekrar durumlarında ne olur, hangi sürümde çalışır, nasıl doğrulanır.
> **Önceki:** [01 · Mevcut durum](01-durum-7-aralik.md) · **Sonraki:** [03 · Teknik tasarım](03-teknik-tasarim.md)
> İşlemlerin teknik sözleşmeleri (girdi, çıktı, yetki, değişen kayıtlar) [03 · 7](03-teknik-tasarim.md#7-modül-sözleşmeleri)’dedir; bu belge kullanıcı tarafını anlatır ve sözleşme kimliğine (ör. **S-12**) gönderme yapar.

---

## 0. Okuma notu

### 0.1 Sürümler

| Kısaltma | Ad | Tarih |
|---|---|---|
| **v0.1** | Ön prototip (bugün) | 7 Aralık 2026 |
| **v0.2** | Gerçek veri | 25 Aralık 2026 |
| **v0.3** | CV okuma | 28 Şubat 2027 |
| **v0.4** | Analiz ve iyileştirme | 28 Mart 2027 |
| **v0.5** | Anlamsal eşleştirme ve ilana özel belge | 18 Nisan 2027 |
| **v0.9** | Sunum adayı | 30 Nisan 2027 |
| **v1.0** | Final | Mayıs 2027 başı (varsayım V-01) |

Ayrıntı: [05 · Yol haritası](05-yol-haritasi-mayis-2027.md).

### 0.2 Her ekranda ortak davranışlar

Aşağıdaki kurallar her ekran için geçerlidir; ekran tablolarında yalnızca farklı olan yazılır.

| Durum | Davranış |
|---|---|
| Sayfa yenilenir | v0.2’den itibaren bütün veri sunucudan yeniden okunur; kaydedilmemiş form taslakları (CV formu, ilan sihirbazı) tarayıcıda tutulur ve geri yüklenir. |
| Geri tuşu | Kaydedilmiş hiçbir şey geri alınmaz. Kaydedilmemiş değişiklik varsa “Kaydedilmemiş değişiklikler var” uyarısı çıkar. |
| İşlem sürerken çıkılır | Sunucuya ulaşmış işlem tamamlanır; ulaşmamışsa hiç olmamış sayılır. Hak harcayan işlemlerde yarım işlem hak tüketmez ([03 · 6](03-teknik-tasarim.md#6-kredi-sistemi)). |
| Düğmeye iki kez basılır | Düğme işlem süresince devre dışıdır. Yine de ikinci istek gelirse aynı **istek kimliği** taşıdığı için ikinci kez uygulanmaz (eşleştirme, başvuru, yapay zekâ işlemleri, ödeme). |
| Yetkisiz erişim | Giriş yoksa giriş ekranına, yanlış roldeyse kendi panosuna yönlendirilir; veri zaten RLS ile dönmez. |
| Sunucu hatası | Türkçe, ne olduğunu ve ne yapılacağını söyleyen mesaj; özür dilenmez; hata kimliği gösterilir. Teknik ayrıntı gösterilmez. |
| Yükleniyor | 300–800 ms iskelet; 2 saniyeyi aşan işlemlerde ilerleme metni. |
| Boş durum | Ne olmadığını ve ne yapılacağını söyleyen kutu ve tek bir eylem düğmesi. |
| Mobil | 390 px’te yatay kaydırma yok; tablolar karta dönüşür. |

### 0.3 Aktörler

| Aktör | Tanım |
|---|---|
| Ziyaretçi | Giriş yapmamış kişi |
| Aday | Rolü `aday` olan hesap |
| İşveren | Rolü `isveren` olan hesap; bir şirkete sahip |
| Yönetici | Proje ekibi; ayrı paneli yok, Supabase paneli üzerinden ve kayıt altında çalışır (K-23) |
| Sistem | Veritabanı fonksiyonları, arka plan işleri, yapay zekâ ve ödeme bildirimleri |

---

## 1. Giriş ve onboarding

**Akış:** Açılış → Kayıt → (e-posta doğrulama) → Kısa sorular (hedef meslekle başlar) → Plan seçimi → Pano.

### 1.1 Açılış sayfası (`/`)

| Başlık | Açıklama |
|---|---|
| Nereden gelir | Doğrudan adres, paylaşılan bağlantı, çıkış sonrası |
| Ne görür | Başlık “CV’ni akşam kur, sabah başvur.”; kaydırdıkça ilerleyen 3B mahalle: CV’nin kurulması, eşleşen satır, uyan ilanlar, üç kapıda eşleşme / eksik şart / ilana özel sürüm; ardından işveren bölümü ve SSS |
| İşlemler | Ücretsiz başla → kayıt; Giriş yap → giriş; İşverenler için → kayıt (işveren seçili) |
| Sonraki adım | Kayıt veya giriş. Giriş yapmış kullanıcı için başlıktaki düğme “Panoma git” olur (v0.2) |
| Veri | Okuma yok (metinler sabit) |
| Erişim | Herkes |
| Hata | Yok |
| Sürüm | v0.1 (çalışıyor) |
| Doğrulama | 390 px taşma yok; “Ücretsiz başla” kayda gider; hareketi azalt ayarında animasyon durur |

### 1.2 Kayıt (`/kayit`)

| Başlık | Açıklama |
|---|---|
| Nereden gelir | Açılış, giriş ekranındaki “Hesap oluştur” |
| Ne görür | Hesap türü (Aday / İşveren), ad soyad, e-posta, şifre, aydınlatma metni bağlantısı ve onay kutusu (v0.9’dan itibaren zorunlu), sağda ürün penceresi |
| İşlemler | Hesap oluştur |
| Doğrulama kuralları | Ad 2–80 karakter; e-posta biçimi; şifre en az 8 karakter, en az bir harf ve bir rakam; hata alanın altında |
| Veri | Kimlik sisteminde kullanıcı oluşur; aynı işlemde `profiles` (rol, ad, e-posta) ve rol adaysa boş `candidate_profiles` oluşur (S-01) |
| Erişim | Ziyaretçi; giriş yapmış kullanıcı panosuna yönlendirilir |
| Servis | Supabase Auth |
| Sonraki adım | E-posta doğrulaması açıksa “E-postanı doğrula” ekranı; kapalıysa aday → kısa sorular, işveren → şirket profili |
| Hata | E-posta kayıtlıysa “Bu e-postayla bir hesap var. Giriş yap.”; zayıf şifre; ağ hatası “Kayıt tamamlanamadı, tekrar dene.” |
| Tekrar | İki kez basılırsa ikinci istek “e-posta kayıtlı” hatasına düşer; kullanıcıya giriş önerilir |
| Sürüm | v0.1 örnek (kaydetmez); **v0.2 gerçek** |
| Doğrulama | Aday ve işveren kaydı sonrası doğru adım; profil satırı oluştu; aynı e-postayla ikinci kayıt reddedildi |

### 1.3 E-posta doğrulama ve giriş (`/giris`)

| Başlık | Açıklama |
|---|---|
| Nereden gelir | Açılış, kayıt sonrası doğrulama bağlantısı, oturumu dolmuş kullanıcı |
| Ne görür | E-posta, şifre, “Şifremi unuttum”, “Hesap oluştur” |
| İşlemler | Giriş yap |
| Veri | Oturum açılır; rol ve ilerleme okunur (S-02) |
| Sonraki adım | Aday: kısa sorular bitmemişse kısa sorular → plan dönemi yoksa plan → pano. İşveren: şirket yoksa şirket profili → pano. Oturum düştüğü için gelinmişse kaldığı adres |
| Hata | “E-posta veya şifre hatalı.” (hangisinin hatalı olduğu söylenmez); e-posta doğrulanmamışsa “E-postanı doğrula” ve yeniden gönder bağlantısı |
| Tekrar | Ardışık hatalı denemelerde kimlik sisteminin bekleme süresi |
| Sürüm | v0.1 şifresiz düğmeler; **v0.2 gerçek** |
| Doğrulama | Çıkış/giriş sonrası veriler duruyor; yarım kalan kullanıcı doğru adıma gidiyor |

### 1.4 Şifre sıfırlama (`/sifre-sifirla`)

| Başlık | Açıklama |
|---|---|
| Akış | E-posta gir → hesap olsun olmasın “Hesap varsa bağlantı gönderildi” → bağlantı → yeni şifre → giriş |
| Kurallar | Bağlantı tek kullanımlık ve kısa süreli; yeni şifre kayıttaki kurallara uyar |
| Sürüm | v0.2 |
| Doğrulama | Var olmayan e-postada da aynı mesaj; eski şifre çalışmıyor |

### 1.5 Kısa sorular (`/baslangic`)

| Adım | Soru | Kaydedilen alan | Kural |
|---|---|---|---|
| 1 | Şu an iş ya da staj arıyor musun? | `search_status` | Tek seçim; seçince kendiliğinden ilerler |
| 2 | Hangi meslekte veya pozisyonda çalışmak istiyorsun? | `target_role` | Serbest metin + gruplanmış öneriler; 2–80 karakter |
| 3 | Ne tür bir iş arıyorsun? | `work_types` | En az bir: staj, tam zamanlı, yarı zamanlı |
| 4 | Hangi şehirde çalışmak istiyorsun? | `city`, `remote_ok` | 81 il; “Uzaktan çalışabileceğim ilanları da göster” |
| 5 | İlanlara senin için baktık | — | Cevaplara uyan yayındaki ilan sayısı, seçilen meslekle örtüşenler önce; örtüşen yoksa “Mesleğine uyan ilanlar yolda”. **Hak harcamaz.** |
| 6 | ProofCV sana en çok nerede yardım etsin? | `goals` | En az bir seçim |

| Başlık | Açıklama |
|---|---|
| Nereden gelir | Aday kaydı, kısa soruları bitmemiş aday girişi, Ayarlar → “Tercihleri değiştir” |
| Veri | Bitir’de `candidate_profiles` güncellenir, `onboarding_done` işaretlenir (S-03). Ara adımlar tarayıcıda tutulur; sayfa yenilenirse kaldığı adımdan devam eder |
| Erişim | Yalnızca aday; profil sahibi |
| Sonraki adım | Plan dönemi yoksa plan seçimi; varsa (tercih güncellemesi) pano ve “Tercihlerin değişti, eşleştirmeyi yenile” uyarısı |
| Hata | Kayıt başarısızsa son adımda kalır, “Cevapların kaydedilemedi, tekrar dene.” |
| Geri | Her adımda geri düğmesi; ilk adımda açılışa dönüş sorulur |
| Sürüm | v0.1 (1. ve 6. soru kaydedilmiyor); **v0.2 bütün cevaplar kaydedilir** |
| Doğrulama | Altı alan veritabanında; Ebe/Ankara/Staj için önizleme meslekle örtüşen ilanları gösteriyor; diyetisyen gibi örtüşmeyen meslekte alakasız ilan gösterilmiyor |

### 1.6 Plan seçimi (`/plan`)

| Başlık | Açıklama |
|---|---|
| Nereden gelir | Kısa soruların sonu; Ayarlar → “Planı değiştir”; plan dönemi olmayan aday girişi |
| Ne görür | Ücretsiz (önerilen başlangıç) ve Pro (örnek) kartları, karşılaştırma tablosu, “Ücretsiz devam et” her zaman belirgin |
| İşlemler | Ücretsiz devam et; Pro’yu seç |
| Veri | Plan dönemi açılır veya plan değişir (S-05) |
| Kurallar | Dönem tarihi korunur; yükseltmede limit hemen artar; düşürmede dönem sonunda (K-14). Pro seçimi v0.9’a kadar ödemesizdir ve “Örnek plan” yazar; v0.9’da ödeme akışı (bölüm 8) |
| Sonraki adım | Aday panosu |
| Hata | “Plan seçilemedi, tekrar dene.” |
| Tekrar | Aynı planı yeniden seçmek bir şey değiştirmez |
| Sürüm | v0.1 (dönem her seçimde yeniden başlıyor, F8); **v0.2 kurallı** |
| Doğrulama | Dönem ortasında Pro’ya geçiş dönem bitişini değiştirmiyor; kullanılan hak korunuyor |

### 1.7 Aday panosu (`/aday`) — ilk karşılaşma ve geri dönüş

| Başlık | Açıklama |
|---|---|
| Nereden gelir | Plan seçimi, giriş, menüdeki “Panom” |
| Ne görür | Selamlama; 4 sayaç (profil tamamlama, kaydedilen ilan, başvuru, kalan eşleştirme hakkı); “Sana uyan ilanlar” (ilk kez: “İlk eşleştirmeni çalıştır”); CV puanı ve en önemli 3 bulgu (analiz yoksa “Henüz analiz yok”); son etkinlikler; varsa “N yeni ilan tercihlerine uyuyor” |
| İşlemler | Eşleştirmeyi çalıştır / yenile (1 hak, bölüm 4.3); CV Stüdyosu’nu aç; tercihleri değiştir; plan ve kullanımı incele |
| Veri | Profil, plan dönemi ve kalan haklar (S-06), takip ve başvuru sayıları, son eşleştirme, ana CV’nin son analizi |
| Sayaç hesapları | [03 · 7](03-teknik-tasarim.md#7-modül-sözleşmeleri) S-41 |
| Sürüm | v0.1 (örnek); v0.2 gerçek sayaçlar; v0.4 gerçek CV puanı |
| Doğrulama | Yeni hesapta sayaçlar sıfır ve anlamlı boş durumlar; işveren ilan yayımladıktan sonra yeni ilan uyarısı |

### 1.8 Ayarlar (`/aday/ayarlar`)

| Sekme | İçerik | İşlem | Sürüm |
|---|---|---|---|
| Profil | Ad, e-posta, profil tamamlama adımları | Adı düzenle (v0.2); e-posta değiştir (v0.9, yeni adrese doğrulama) | v0.1 görüntüleme |
| İş arama tercihleri | Hedef pozisyon, şehir, çalışma türü, uzaktan | Kısa sorulara git ve güncelle | v0.1 |
| Plan ve kullanım | Aktif plan, dönem, yenilenme tarihi, **özellik bazında kalan hak** | Planı değiştir | v0.1 yalnızca eşleştirme; v0.4 bütün özellikler |
| Bildirimler | Bildirim tercihleri | Aç/kapat | v0.1 örnek görünüm; v0.9 gerçek |
| Hesap | Verilerimi indir, hesabımı sil | Onay penceresiyle (S-45, S-46) | v0.9 |

Çıkış: menüde “Çıkış yap” (v0.2); oturum kapanır, açılışa dönülür.

---

## 2. CV oluşturma ve yükleme

**Akış:** CV Stüdyosu → (a) Sıfırdan oluştur: şablon seç → bölüm bölüm doldur → önizle → kaydet; veya (b) PDF yükle → metin çıkarma → bölümlere ayırma → alanlara yerleştirme → aday doğrular → kaydet. İki yol da aynı CV yapısına çıkar ve ilk kayıt **sürüm 1**’dir. Ardından analiz (bölüm 3).

### 2.1 CV Stüdyosu (`/aday/cv`)

| Başlık | Açıklama |
|---|---|
| Nereden gelir | Menü, pano, bulgu bağlantıları |
| Ne görür | Solda bölüm menüsü; ortada seçilen sürümün önizlemesi; sağda analiz (puan, ATS sonucu, bölüm puanları, bulgular); üstte sürüm seçici (“Ana CV · sürüm 3”) ve “CV oluştur / Düzenle”, “CV yükle”, “Yeniden analiz et” |
| Ana CV yoksa | “Henüz CV’n yok” boş durumu ve iki seçenek: “Sıfırdan oluştur”, “PDF yükle” |
| Veri | Ana CV, sürümleri, yüklenen dosyalar, sürümün analizi |
| Erişim | Yalnızca CV sahibi |
| Sürüm | v0.1 örnek CV; v0.2 gerçek CV ve sürümler; v0.3 PDF’ten okuma; v0.4 gerçek analiz |

### 2.2 Şablon seçimi ve sıfırdan doldurma (`/aday/cv/duzenle`)

| Başlık | Açıklama |
|---|---|
| Şablonlar | Varsayılan (Sade, tek sütun), Kompakt, Vurgulu. Şablon yalnızca görünüştür; içerik şablondan bağımsız saklanır; sonradan değiştirilebilir (v0.5’te PDF çıktısında) |
| Bölümler | Kişisel bilgiler, özet, deneyimler (staj dahil), eğitim, beceriler, sertifikalar; satır ekle, sil, sırala |
| Alan kuralları | [03 · 4.3](03-teknik-tasarim.md#43-cv-içeriği-cvdata) |
| Kaydet | Doğrulama → yeni değişmez sürüm (S-10). Kaydetmeden çıkışta uyarı |
| Taslak | Yazılan her şey tarayıcıda taslak olarak tutulur; sayfa kapansa bile geri yüklenir |
| Sonraki adım | Kayıttan sonra “Analiz et” önerisi (v0.4’ten itibaren 1 analiz hakkı) |
| Hata | Alan hataları alan altında; kayıt hatasında taslak korunur |
| Tekrar | “Kaydet” iki kez basılırsa ikinci istek aynı istek kimliğiyle gelir ve yeni sürüm açmaz |
| Sürüm | **v0.2** (form ve sürümleme); v0.5 şablon değiştirme ve PDF |
| Doğrulama | İki kayıt → sürüm 1 ve 2; sürüm 1 değişmedi; boş zorunlu alanla kaydedilemiyor |

### 2.3 PDF yükleme ve bilgi çıkarma

| Adım | Kullanıcı ne görür | Sistem ne yapar | Hata ve sonuç |
|---|---|---|---|
| 1. Dosya seç | Yalnızca PDF seçilebilir | Tür (dosya imzasıyla) ve boyut (≤ 5 MB) kontrolü | “Yalnızca PDF yükleyebilirsin.” / “Dosya 5 MB’tan büyük.” |
| 2. Yükleme | İlerleme çubuğu | Dosya adayın özel klasörüne yüklenir; dosya kaydı “bekliyor” (S-11) | Yükleme kesilirse kayıt oluşmaz, dosya temizlenir |
| 3. Okuma | “CV’n okunuyor” (en fazla 60 sn) | Python CV servisi metni ve okuma sırasını çıkarır (S-12) | Metin yoksa: “Bu PDF’ten metin okunamadı (taranmış olabilir). CV’ni formla oluşturabilirsin.” Kayıt “hata” |
| 4. Bölümleme | — | Metin bölümlere ve kayıtlara ayrılır; her deneyim kaydı (kurum, unvan, tarih, maddeler) bütün kalır | Emin olunamayan parça “kontrol et” işaretli |
| 5. Alanlara yerleştirme | Form, çıkarılan bilgilerle dolu açılır; düşük güvenli alanlar sarı çerçeveli | Her alan için güven düzeyi | — |
| 6. Aday doğrular | Aday alanları düzeltir, siler, ekler | — | **Aday onaylamadan çıkarılan bilgi CV olarak kullanılmaz** |
| 7. Kaydet | “CV’n kaydedildi · sürüm 1” | Yeni sürüm (S-10); dosya kaydı “işlendi” | — |

| Başlık | Açıklama |
|---|---|
| Ana CV zaten varsa | Yükleme yeni bir sürüm önerir; aday “Mevcut CV’nin yeni sürümü olarak kaydet” veya “Vazgeç” der |
| Dosyalar | “Yüklediğim dosyalar” listesinde ad, tarih, durum; indir ve sil. Silinen dosyadan üretilmiş sürümler silinmez |
| Hak | Yükleme ve okuma hak harcamaz; kötüye kullanım hız sınırıyla önlenir |
| Sürüm | v0.1 örnek (dosya okunmaz, PDF/DOC/DOCX seçilebiliyor); **v0.2 yükleme, listeleme, silme (okuma yok)**; **v0.3 okuma ve doğrulama** |
| Doğrulama | Metinli PDF’te alanlar dolu geliyor; taranmış PDF’te anlaşılır mesaj; 6 MB dosya reddediliyor; başka adayın dosyası hiçbir yoldan açılamıyor |

**Önceki RAG çalışmasından yeniden kullanılacaklar** (kodu gelmeyecek, mantığı yeniden yazılacak; B-01): okuma sırasını koruyarak metin çıkarma, anlamlı bölüm başlıklarını tanıma, deneyim kaydını bütün tutan parçalama, parça bazında değerlendirme. Ayrıntı: [03 · 2](03-teknik-tasarim.md#2-teknolojiler-ve-sorumlulukları).

---

## 3. CV analizi ve iyileştirme

**Akış:** Analiz et (1 hak) → genel puan + ATS sonucu + bölüm puanları + bulgular → bulguya tıkla → (bilgi eksikse) Ask AI sorusu → aday cevaplar veya atlar → Fix AI önerisi (önceki / önerilen / gerekçe) → aday kabul eder, düzenleyip kabul eder veya atlar → kabul edilenler yeni sürümde → ilgili bölüm yeniden değerlendirilir.

### 3.1 Analiz

| Başlık | Açıklama |
|---|---|
| Tetikleyen | “Analiz et” / “Yeniden analiz et” (bir CV sürümü üzerinde) |
| Ne olur | Kurallı kontroller (model gerektirmez) + model değerlendirmesi (bölüm bölüm) + bütünlük kontrolü (bölümler birlikte). Ayrıntı: [03 · 8](03-teknik-tasarim.md#8-yapay-zekâ-veri-ilkeleri-ve-analiz) |
| Sonuç | Genel puan (0–100), ATS sonucu (Geçti / Dikkat / Kaldı), bölüm puanları ve notları, öncelikli bulgular |
| Hak | 1 analiz hakkı; aynı sürüm için tekrar istenirse kayıtlı sonuç gösterilir ve hak düşmez (S-20) |
| Bekleme | “CV’n analiz ediliyor” (en fazla 30 sn) |
| Hata | “Analiz şu an yapılamadı, hakkın iade edildi.” |
| İptal | Sayfadan çıkılırsa analiz arka planda biter; dönüldüğünde sonuç görünür. Bitmezse 10 dakika içinde hak iade edilir |
| Erişim | Yalnızca CV sahibi; işveren analizleri hiçbir zaman görmez |
| Sürüm | v0.1 örnek; **v0.4 gerçek** (OpenAI yoksa yalnızca kurallı kontroller, B-02) |
| Doğrulama | Aynı sürüm iki kez → 1 hak; servis hatası → hak iade; puan ve bulgular sürüme bağlı |

### 3.2 Bulgu → Ask AI → Fix AI

| Durum | Kullanıcı ne görür | İşlemler | Kayıt |
|---|---|---|---|
| Bulgu açık | Bölüm, CV’deki ilgili metin (vurgulu), başlık, gerekçe, öncelik | “Öneriyi incele”, “Atla” | — |
| Soru soruldu (Ask AI) | Tek, somut, yönlendirmeyen bir soru (ör. “Hasta kabulünde hangi işleri yaptın?”) | Cevabı yaz ve gönder; “Bu soruyu atla”; “Bunu yapmadım” | Cevap bulguya bağlanır (S-21) |
| Öneri hazırlanıyor | İlerleme | — | 1 Fix AI hakkı ayrılır (S-22) |
| Öneri hazır (Fix AI) | **Önceki** metin, **önerilen** metin, **gerekçe** (hangi CV bilgisine ve hangi cevaba dayandığı) | Kabul et; düzenle ve kabul et; atla | — |
| Kabul edildi | “Değişiklik CV’ne eklendi” | “Değişiklikleri kaydet” (aynı oturumdaki kabuller tek sürümde toplanır) | Yeni sürüm (S-23) |
| Atlandı / yapmadım | Bulgu kapanır | — | Bulgu “atlandı”; aynı metin sonraki sürümde durduğu sürece tekrar gösterilmez |

| Başlık | Açıklama |
|---|---|
| Kurallar | Öneri yalnızca CV’deki bilgiyi ve bu sorunun cevabını kullanır; yeni kurum, tarih, sayı, araç, sertifika eklenmez (K-03). Öneri yalnızca bulgunun işaret ettiği metni değiştirir |
| Denetim | Önerideki sayılar ve özel adlar CV ve cevapta geçmiyorsa öneri gösterilmez, bir kez yeniden denenir; yine geçemezse “Bu bulgu için öneri üretilemedi”, hak iade |
| Onaydan sonra yeniden çalışanlar | (1) Kurallı kontroller bütün CV için; (2) değişen bölümün model değerlendirmesi; (3) bütünlük kontrolü (ör. beceri–deneyim uyumu). Bu kısmi değerlendirme **hak harcamaz**. Genel puan güncellenir; tam analiz için “Yeniden analiz et” 1 hak |
| Hangi sürüme | Öneri, bulgunun ait olduğu sürüm üzerine üretilir. Kabul anında **o sürümün kopyası + kabul edilen değişiklikler** yeni sürüm olur. Bu arada başka bir sürüm kaydedilmişse aday uyarılır: “CV’n bu öneriden sonra değişti; öneriyi son sürüme uygulamak ister misin?” |
| Sürüm | v0.1 örnek akış (kabul ana CV’yi yerinde değiştiriyor, F2); **v0.4 gerçek** |
| Doğrulama | Öneri kabul → yeni sürüm, eski sürüm aynı; önerideki her özel ad CV veya cevapta geçiyor; “Bunu yapmadım” → öneri üretilmiyor |

---

## 4. İlan kaynakları ve eşleştirme (aday tarafı)

### 4.1 İlan kaynakları

| Kaynak | Kim ekler | Kim görür | Başvuru | Sürüm |
|---|---|---|---|---|
| Platform ilanı | İşveren | Bütün adaylar (yayındayken) | Platform içi “Başvur” | v0.1 (tarayıcıda), v0.2 gerçek |
| Dış ilan (elle) | Aday: bağlantı + isteğe bağlı metin | Yalnızca ekleyen aday | Kaynak sitede; dönüşte “Başvurdum” | v0.5 |
| Otomatik dış kaynak | Sistem; koşulları yazılı uygun kaynaktan | Bütün adaylar | Kaynak sitede | Koşula bağlı (B-04, E-03) |

### 4.2 İlanlar (`/aday/ilanlar`) ve ilan detayı (`/aday/ilan/[id]`)

| Başlık | Açıklama |
|---|---|
| Ne görür (liste) | Arama (pozisyon, şirket, beceri), filtreler (şehir, çalışma türü, çalışma biçimi, sektör), kartlar (şirket, pozisyon, şehir, tür/biçim, son tarih, “Eşleşme” rozeti, “Başvurdun” / “Kapandı” etiketleri), 20’şer sayfa |
| Ne görür (detay) | “Neden önerildi?” (yalnızca son eşleştirmede olan ilanda), görevler, **zorunlu şartlar ve her birinin durumu** (CV’de var + kanıt satırı / kısmen / bilgi eksik), tercih edilenler, son tarih, benzer ilanlar; sağda “Kaydet”, “Başvuru hazırla”, “Başvur”, “İlanı bildir” |
| Veri | Yayındaki ilanlar ve şirket adları; adayın takip ve başvuru durumu |
| Hak | Bakmak, aramak, filtrelemek, kaydetmek ücretsiz |
| Erişim | Aday; taslak ve başka şirketin kapalı ilanı görünmez; aday kaydettiği/başvurduğu kapanmış ilanı “Kapandı” etiketiyle görür |
| Hata | İlan bulunamazsa “İlan bulunamadı” ve listeye dönüş |
| Sürüm | v0.1; v0.2 veritabanı ve “Başvur”; v0.5 kısmen durumu ve anlamsal gerekçe; v0.9 “İlanı bildir” |
| Doğrulama | Taslak ilan adresle açılamıyor; kapalı ilan listede yok; filtreler birlikte çalışıyor |

### 4.3 Eşleştirme

| Adım | Ne olur | Kullanıcı ne görür |
|---|---|---|
| 1. Süz | Yayındaki platform ve otomatik kaynaklı ilanlar; şehir adayınki (uzaktan açıksa uzaktan ilanlar da); çalışma türü adayın seçtiklerinden | — |
| 2. Sırala | v0.1–v0.4: kelime puanı; v0.5’ten itibaren anlamsal sıralama + kelime puanı birleşimi ([03 · 9](03-teknik-tasarim.md#9-eşleştirme)) | Sıralı liste; puan sayı olarak gösterilmez |
| 3. Gerekçe | En fazla 3 cümle: tercih uyumu, pozisyon uyumu, en güçlü kanıt satırı | “Neden önerildi?” |
| 4. Şartlar | Her zorunlu şart için durum ve kanıt; **benzerlikten ayrı** | Detayda şart listesi |

| Başlık | Açıklama |
|---|---|
| Hak | Bir çalıştırma 1 eşleştirme hakkı; sonuç saklanır, açmak ücretsiz (S-31) |
| İstek kimliği | Düğmeye her basışta tarayıcı bir kimlik üretir; çift tık ve yeniden deneme aynı kimliği taşır → hak bir kez düşer |
| Hak bitti | “Bu ay eşleştirme hakkın bitti. [yenilenme tarihi]’nde yenilenecek. Pro ile ayda 15 hak.” Düğme devre dışı |
| Tazelik | Sonuç hangi CV sürümü ve tercihlerle üretildiğini saklar; biri değişirse “güncel değil” etiketi |
| Yeni ilan | Son eşleştirmeden sonra yayımlanan uygun ilan sayısı panoda; hesaplamak hak harcamaz |
| Kapanan ilan | Sonuçta “Kapandı” etiketiyle en alta iner |
| Sürüm | v0.1 (tarayıcı); v0.2 sunucuda; v0.5 anlamsal |
| Doğrulama | Ücretsiz planda 4. çalıştırma engelleniyor; çift tıkta 1 hak; tercih değişince “güncel değil” |

### 4.4 “Bunlar da ilgini çekebilir”

| Başlık | Açıklama |
|---|---|
| Ne zaman | Süzme sonucunda 3’ten az ilan kalırsa |
| Ne gösterilir | Esnetilmiş tercihlerle bulunan en fazla 5 ilan; her birinde **hangi tercihin esnetildiği** yazar (“Komşu il: Kırıkkale”, “Çalışma türü: yarı zamanlı”) |
| Esnetme sırası | (1) uzaktan ilanlar (aday kapatmışsa), (2) komşu iller, (3) diğer çalışma türleri. Pozisyon esnetilmez |
| Ana listeyle ilişki | Ana listeye karışmaz; ayrı bölümde |
| Hak | Ana çalıştırmanın parçası; ek hak yok |
| Sürüm | v0.5 |
| Doğrulama | Ankara’da 1 uygun ilan varken Kırıkkale ilanı “Komşu il” etiketiyle ayrı bölümde |

### 4.5 Dış ilan ekleme (`/aday/ilanlar/dis-ekle`)

| Başlık | Açıklama |
|---|---|
| Akış | Bağlantı gir (https) → isteğe bağlı ilan metnini yapıştır → sistem başlık ve şirket adını önerir → aday düzeltir → kaydet → takip listesinde “Kaydedildi” |
| Kurallar | Yalnızca ekleyen aday görür; eşleştirmeye girmez; ilana özel CV ve ön yazı hazırlanabilir; başvuru kaynak sitede |
| Veri | Aday sahipli `dis-manuel` ilan + takip kaydı (S-35) |
| Hata | Geçersiz bağlantı; aynı bağlantı zaten eklenmişse mevcut kayda gider |
| Sürüm | v0.5 |

---

## 5. İşveren ve ilan

**Akış:** İşveren kaydı → Şirket profili (zorunlu ilk adım) → Yeni ilan (temel bilgiler → görevler ve şartlar → önizleme) → Taslak kaydet veya Yayımla → İlanlarım → Düzenle / Kapat / Yeniden yayımla.

### 5.1 Şirket profili (`/isveren/sirket`)

| Başlık | Açıklama |
|---|---|
| Nereden gelir | İşveren kaydı (zorunlu ilk adım); menü |
| Ne görür | Kurum adı, sektör, şehir, kısa tanıtım (1–2 cümle), web adresi; yanda adayın göreceği kurum kartı önizlemesi |
| Kurallar | Kurum adı 2–100 karakter; web adresi https; bir işveren = bir şirket (K-10) |
| Veri | Şirket kaydı oluşur veya güncellenir (S-15) |
| Etkisi | Ad değişikliği bütün ilanlarda ve aday tarafındaki kartlarda görünür |
| Şirket yoksa | Diğer işveren sayfaları buraya yönlendirir |
| Sürüm | v0.1 (sayfa belleğinde, F7); **v0.2 kalıcı** |
| Doğrulama | Yenileme sonrası kalıcı; aday tarafında yeni ad |

### 5.2 Yeni ilan sihirbazı (`/isveren/ilan/yeni`) ve düzenleme (`/isveren/ilan/[id]`)

| Adım | Alanlar | Kural |
|---|---|---|
| 1. Temel bilgiler | Pozisyon, sektör, şehir, çalışma türü, çalışma biçimi | Hepsi zorunlu; eksikse “Devam etmek için pozisyon, sektör ve şehir alanlarını doldurun.” |
| 2. Görevler ve şartlar | Görevler, zorunlu şartlar, tercih edilenler, son başvuru tarihi | Yayın için en az 1 görev ve 1 şart; son tarih bugünden önce olamaz; adaylardan ücret istenemez |
| 3. Önizleme | Adayın göreceği ilan | “Taslak olarak kaydet”, “Yayımla” |

| Başlık | Açıklama |
|---|---|
| Veri | Taslak veya yayında ilan oluşur (S-16); düzenleme aynı kaydı günceller (S-17) |
| Taslak | Sihirbazdaki girişler tarayıcıda tutulur; sayfa kapansa da geri yüklenir |
| Düzenleme | Her alan düzenlenebilir. İlan başvuru aldıysa görev/şart değişikliğinde “Bu ilana başvuranlar eski hâlini gördü” uyarısı; başvurular başvuru anındaki ilan kopyasını korur (K-26) |
| Yayın etkisi | İlan hemen aday listelerine girer; uygun adaylarda “yeni ilan” sayacı artar; eşleştirme sonucuna aday yenileyince girer |
| Sınırlar | Aynı anda en fazla 20 yayında, günde en fazla 10 yeni ilan (V-16); aşılırsa açıklayıcı mesaj |
| Tekrar | “Yayımla” iki kez → tek ilan (istek kimliği) |
| “Örnek ilanı doldur” | Yalnızca sunum ve geliştirme ortamında görünür |
| Sürüm | v0.1; **v0.2 kalıcı** |
| Doğrulama | Görevsiz ilan yayımlanamıyor; başvurusu olan ilanın başlığı değişince başvurular kaybolmuyor |

### 5.3 İlanlarım (`/isveren/ilanlar`)

| Geçiş | Kural |
|---|---|
| Taslak → Yayında | Yayın kuralları sağlanmalı |
| Yayında → Taslak | Yalnızca hiç başvuru almamışsa |
| Yayında → Kapalı | İşveren veya son tarih geçince sistem (v0.9). Yeni başvuru alınmaz; eşleştirmeye girmez; başvuru ve takip kayıtları **silinmez** |
| Kapalı → Yayında | Son tarih geçmişse yeni tarih zorunlu |
| Silme | Yok |

Ekranda Tümü / Yayında / Taslak / Kapalı sekmeleri, her ilanda başvuru sayısı. Sürüm: v0.1; v0.2 kalıcı; v0.9 son tarih işi.

### 5.4 İşverenin erişim sınırları

| İşveren görebilir | İşveren göremez |
|---|---|
| Kendi şirketi ve bütün ilanları (taslak, kapalı dahil) | Başka şirketin taslak ve kapalı ilanları |
| Kendi ilanlarına gelen başvurular | Başka şirketin ilanlarına gelen başvurular |
| Başvuran adayın adı ve **o başvuruda gönderilen CV sürümü** | Adayın diğer CV sürümleri, analizleri, Ask/Fix kayıtları, takip listesi, eşleştirme sonuçları, kullanım hakları, yüklediği PDF |
| Kendi notları | Adayın notları |
| Kendi ilanına gelen şikâyet sayısı | Şikâyet edenin kimliği |

---

## 6. İlana özel CV ve ön yazı

**Akış:** İlan detayı → “Başvuru hazırla” → ilan özeti (önemli ve gözden kaçabilecek bilgiler) → şart–CV eşlemesi → gerekirse Ask AI soruları (en fazla 3) → Fix AI önerileri (yalnızca bu ilanla ilgili) → kabul → ilana özel CV’nin yeni sürümü → isteğe bağlı ön yazı → PDF.

| Adım | Ne olur | Kural |
|---|---|---|
| 1. İlan özeti | Görevler, zorunlu şartlar, tercihler ayrıştırılır; **talimatlar** (son tarih, ek belge, başvuru kanalı, “ön yazı isteniyor” gibi) ayrıca kutuda gösterilir | Modelin çıkardığı örtük gereksinim zorunlu şart gibi gösterilmez, “İlanda açıkça yazmıyor” etiketi taşır |
| 2. Eşleme | Her görev ve şart için CV’deki en güçlü kanıt satırı; durum: var / kısmen / eksik | — |
| 3. Sorular | Kanıtı zayıf ama ilgili olabilecek deneyim için Ask AI (ör. “Stajında hasta kayıt sistemi kullandın mı?”) | En fazla 3 soru; atlanabilir |
| 4. Öneriler | Fix AI yalnızca bu ilanla ilgili maddelere öneri; ilgili deneyimi üste alma da bir öneri | K-03; her öneri ayrı kabul edilir |
| 5. İlana özel CV | Kabullerle **ana CV’den ayrı** bir CV açılır (“Ankara Ebelik CV”), kendi sürüm 1’i oluşur; ana CV değişmez | Bir ilan için en fazla bir ilana özel CV; tekrar “Başvuru hazırla” mevcut olanı açar |
| 6. Ön yazı | “Ön yazı oluştur” ile isteğe bağlı; 3 paragraf; yalnızca CV’deki bilgiye dayanır; deneyim örtüşmüyorsa bunu dürüstçe söyler | Aday düzenler, kopyalar, kaydeder |
| 7. PDF | Seçilen şablonla metni seçilebilir PDF; dosya adı “Ad-Soyad_Pozisyon_CV” | Başarısızsa veri ve önizleme korunur, hak iade |

| Başlık | Açıklama |
|---|---|
| Hak | İlana özel CV hazırlama 1 hak; ön yazı 1 hak; PDF’i tekrar indirmek ve elle düzenleme ücretsiz |
| Takip | Hazırlama başlayınca takip kaydı yoksa oluşur ve durum “Hazırlanıyor” olur |
| Ana CV sonradan değişirse | İlana özel CV etkilenmez; “Ana CV’n güncellendi; değişiklikleri bu CV’ye de almak ister misin?” önerisi |
| Veri | İlana özel CV ve sürümleri, ön yazı belgesi, PDF dosyası (S-25, S-26, S-27) |
| Erişim | Yalnızca aday; işveren yalnızca başvuruda gönderilen sürümü ve eklenen ön yazıyı görür |
| Sürüm | v0.1 örnek (taslak + şablonla ön yazı); v0.2 ilana özel CV ayrı kayıt olarak saklanır (elle düzenleme); **v0.5 model destekli akış ve PDF** |
| Doğrulama | Ana CV değişmedi; ön yazıda CV’de olmayan bilgi yok; PDF’te Türkçe karakterler doğru ve metin seçilebilir |

---

## 7. Başvuru ve takip

### 7.1 Platform içi başvuru

| Adım | Ne olur |
|---|---|
| 1 | Aday ilan detayında “Başvur”a basar |
| 2 | Pencere: CV sürümleri listesi (ilana özel CV varsa en üstte ve önerili), isteğe bağlı ön yazı, “İşveren yalnızca seçtiğin sürümü görecek” notu |
| 3 | Onay → kontroller: ilan yayında ve platform başvurulu; sürüm adayın; daha önce başvurulmamış |
| 4 | Tek işlemde: başvuru oluşur (gönderilen sürüm, gerekçe, ilanın o anki görev/şart kopyası), takip kaydı “Başvuruldu” olur ve sürüme kilitlenir, işverene bildirim (S-32) |
| 5 | “Başvurun gönderildi · Ankara Ebelik CV sürüm 2” |

| Başlık | Açıklama |
|---|---|
| Tekrar | Aynı ilana ikinci başvuru: “Bu ilana zaten başvurdun.” Çift tık tek başvuru üretir |
| İlan bu arada kapandıysa | “Bu ilan başvuruya kapandı.” |
| Geri çekme | “Başvurumu geri çek” (v0.9): başvuru “Geri çekildi”, işveren listesinde soluk; tekrar başvuru yok |
| Sonradan CV değişirse | Başvuru gönderilen sürümü göstermeye devam eder (K-12) |
| Sürüm | v0.1 yok (F5); **v0.2** |
| Doğrulama | Başvuru başka tarayıcıdaki işveren panelinde görünüyor; sürüm 2 oluşturulunca işveren hâlâ sürüm 1’i görüyor |

### 7.2 Dış başvuru

| Adım | Ne olur |
|---|---|
| 1 | Aday ilana özel CV’sini PDF olarak indirir (veya kendi CV’sini kullanır) |
| 2 | “Kaynak sitede başvur” bağlantısı yeni sekmede açılır; **bu tıklama durumu değiştirmez** (K-17) |
| 3 | Aday geri dönünce ilan kartında “Başvurdun mu?” sorusu; “Başvurdum” der |
| 4 | Pencere: “Hangi CV’yi kullandın?” — sürümler listesi (varsayılan: son indirdiği), “Listede olmayan bir CV kullandım” seçeneği |
| 5 | Takip “Başvuruldu”, seçilen sürüm kilitlenir (S-36) |

Dış başvuruda bütün durumları aday değiştirir. Sürüm: v0.1 durum menüsüyle (etiket kilitleniyor); v0.2 sürüm seçimi; v0.5 dış ilan ve “Başvurdum” akışı.

### 7.3 Durumlar ve kim değiştirir

| Aday takip durumu | Kim değiştirir | İşveren aşaması (platform) | Kim değiştirir |
|---|---|---|---|
| Kaydedildi | Aday | — | — |
| Hazırlanıyor | Aday / sistem (hazırlama başlayınca) | — | — |
| Başvuruldu | Sistem (platform) / aday (dış) | Yeni | Sistem |
| (Başvuruldu, “İncelemede” bilgisiyle) | — | İncelemede | İşveren |
| Mülakat | Sistem (platform, işverenden) / aday (dış) | Mülakat | İşveren |
| Sonuçlandı | Sistem (platform) / aday (dış) | Sonuçlandı (+ olumlu / olumsuz) | İşveren |
| — | — | Geri çekildi | Aday |

| Kural | Açıklama |
|---|---|
| Eşitleme | İşveren Mülakat veya Sonuçlandı yapınca adayın takibi otomatik güncellenir ve bildirim gider (S-33) |
| Sonuç | Olumsuz sonuç adaya nazik bir dille gösterilir; işveren notu adaya **asla** gösterilmez |
| Platform başvurusunda aday | Durumu elle değiştiremez (işveren yönetir); notunu yazabilir, arşivleyebilir |
| Silme | Başvurulmuş takip kaydı silinemez, arşivlenir; başvurusuz kayıt silinir |
| Mülakat tarihi | İsteğe bağlı; işveren girerse adayın takibine de yazılır |

### 7.4 Başvurularım (`/aday/basvurular`)

Tablo ve kanban (Kaydedildi, Hazırlanıyor, Başvuruldu, Mülakat, Sonuçlandı); her kayıtta ilan, şirket, kaynak, durum, tarih ve **kullanılan CV sürümü** (ör. “Ebe stajı · LinkedIn · Başvuruldu · Ankara Ebelik CV sürüm 2”). Boşsa “İlanlara git”. Sürüm: v0.1; v0.2 kalıcı ve işveren eşitlemesi.

### 7.5 İşveren: Başvurular (`/isveren/basvurular`) ve aday detayı (`/isveren/basvurular/[id]`)

| Başlık | Açıklama |
|---|---|
| Ne görür (liste) | İlan seçici, aşama sekmeleri (Yeni, İncelemede, Mülakat, Sonuçlandı), aday kartları: ad, okul ve bölüm (gönderilen sürümden), başvuru tarihi, gerekçe, şart durumları, gönderilen sürümün adı |
| Ne görür (detay) | Gönderilen sürümün tam önizlemesi ve PDF indirme, ön yazı (varsa), başvuru anındaki ilan kopyasına göre şart kontrolü, aşama düğmeleri, işveren notu (en fazla 2000 karakter, yalnızca işveren görür), mülakat tarihi ve saati; üstte gizlilik notu |
| Veri | Başvuru, aday adı, gönderilen sürüm (S-34); güncellemede yalnızca aşama, sonuç, not, mülakat tarihi değişir (S-33) |
| Erişim | Bölüm 5.4 |
| Hata | Başvuru bulunamazsa “Başvuru bulunamadı” |
| Sürüm | v0.1 örnek ve sayfa belleğinde (F6); **v0.2 gerçek** |
| Doğrulama | Aşama değişikliği yenilemeden sonra duruyor ve adayın takibine yansıyor; başka şirketin başvurusu adresle açılamıyor |

### 7.6 İşveren panosu (`/isveren`)

Aktif ilan, toplam başvuru (geri çekilmemiş), bu hafta görüntülenme (v0.9’a kadar “örnek”), ortalama ilk yanıt süresi (v0.9’a kadar “örnek”), ilan bazında başvurular grafiği, son 5 başvuru. Hesaplar: [03 · 7](03-teknik-tasarim.md#7-modül-sözleşmeleri) S-42.

---

## 8. Planlar, krediler ve ödeme

### 8.1 Kullanıcı açısından kredi

| İşlem | Hak | Not |
|---|---|---|
| Panoya, ilanlara, kayıtlara, başvurulara bakmak; kaydetmek; başvurmak; takip | Ücretsiz | Ücretsiz plan dahil her zaman |
| Eşleştirme çalıştırma / yenileme | 1 eşleştirme | Sonuç saklanır |
| Tam CV analizi | 1 analiz | Aynı sürüm tekrar → ücretsiz |
| Fix AI önerisi | 1 öneri | Üretilince düşer; kabul sonrası kısmi değerlendirme ücretsiz |
| İlana özel CV | 1 belge | Düzenleme ücretsiz |
| Ön yazı | 1 ön yazı | Düzenleme ücretsiz |
| Ask AI sorusu, CV yükleme ve okuma, PDF’i tekrar indirme | Ücretsiz | — |

Limitler (**varsayım V-02**, kesinleşmedi):

| Özellik | Ücretsiz / ay | Pro (örnek) / ay |
|---|---|---|
| Eşleştirme | 3 | 15 |
| Tam CV analizi | 3 | 20 |
| Fix AI önerisi | 10 | 100 |
| İlana özel CV | 1 | 15 |
| Ön yazı | 1 | 15 |

| Kural | Davranış |
|---|---|
| Dönem | Plan seçildiği andan bir ay; kullanılmayan hak devretmez; dönem bitince ilk istekte yeni dönem açılır |
| Başarılı kullanım sayılır | Hak yalnızca işlem başarıyla bitince kesinleşir |
| Başarısız işlem | Hak iade edilir; kullanıcıya “hakkın iade edildi” denir |
| Tekrarlanan istek | Aynı istek kimliği → önceki sonuç, hak düşmez |
| Aynı anda iki sekme | Hak eksiye düşmez; ikinci istek hak yoksa “hak bitti” alır |
| Görünürlük | Panoda, hak rozetinde ve Ayarlar → Plan ve kullanım’da özellik bazında kalan hak ve yenilenme tarihi |
| Hak bitince | İlgili düğme devre dışı, açıklama ve Pro bağlantısı; diğer özellikler çalışmaya devam eder |

### 8.2 Ödeme

| Durum | Akış |
|---|---|
| v0.2–v0.5 | Pro seçimi ödemesiz; ekranda “Örnek plan, ödeme alınmaz” |
| v0.9 · sağlayıcı hazırsa | Pro → ödeme sağlayıcısının **deneme ortamı** sayfası (test kartı) → dönüş “Ödemen işleniyor” → sunucuya imzalı bildirim gelince Pro açılır → “Pro planın aktif”. Tarayıcının “başarılı” demesine güvenilmez |
| v0.9 · sağlayıcı yoksa (B-03) | **Demo ödeme modu:** kendi taklit ödeme sayfamız; “Bu bir demo ödemesidir” uyarısı; kart bilgisi istenmez; Pro yetkisi sunucuda “demo” işaretiyle açılır. Gerçek sağlayıcıya geçiş yalnızca ödeme bağlantısını değiştirir; plan ve hak mantığı aynı kalır |
| Ödeme başarısız | “Ödeme tamamlanmadı. Ücretsiz planla devam ediyorsun.” |
| Tekrarlı bildirim | Aynı bildirim kimliği ikinci kez işlenmez |
| Yenileme | Bir sonraki dönemde ödeme yoksa dönem ücretsiz açılır, kullanıcı bilgilendirilir |
| İade / itiraz | Pro kaldırılır; açık dönemin limitleri ücretsize iner, kullanılan haklar korunur |
| Gerçek tahsilat | Yok (K-18) |

---

## 9. Yönetici (moderasyon) akışı

Yönetici paneli yoktur (K-23). Bu akış proje ekibinin yürüttüğü işlemleri tarif eder. **v0.9.**

| Adım | Ne olur |
|---|---|
| 1. Bildirim | Aday ilan detayında “İlanı bildir” → sebep (yanıltıcı, ücret talebi, uygunsuz içerik, kapanmış) → kaydedilir. Aynı aday aynı ilanı bir kez bildirebilir (S-37) |
| 2. Otomatik inceleme | Üç farklı adaydan bildirim alan ilan “İncelemede” olur ve listelerden çıkar; işverene “İlanınız incelemeye alındı” bildirimi |
| 3. İnceleme | Ekip Supabase panelinden ilanı ve bildirimleri inceler |
| 4. Karar | Yayına geri al veya kapat; karar ve gerekçe denetim kaydına yazılır; işverene sonuç bildirilir |
| Erişim | Ekip gerçek kullanıcı verisini yalnızca bu inceleme ve destek için, kayıt altında açar |
| İleride | Kötüye kullanım görülürse “yayından önce yönetici onayı” seçeneği açılabilir (E-04) |
| Doğrulama | Üçüncü bildirimde ilan listeden çıkıyor; işveren bildirenin kimliğini göremiyor |

---

## 10. Bildirimler

| Olay | Kime | Uygulama içi | E-posta | Sürüm |
|---|---|---|---|---|
| Tercihlere uyan yeni ilan | Aday | Panoda sayaç | Haftalık özet (aday açarsa) | v0.1 sayaç; e-posta E-05 |
| Başvuru aşaması Mülakat / Sonuçlandı | Aday | Evet | Evet | v0.9 |
| Kaydedilen ilanın son tarihine 3 gün kaldı | Aday | Evet | Hayır | v0.9 |
| Kaydedilen ilan kapandı | Aday | Evet | Hayır | v0.9 |
| Hak bitti / yenilendi | Aday | Evet | Hayır | v0.9 |
| Yeni başvuru | İşveren | Menüde sayaç | Günlük özet | v0.2 sayaç; e-posta E-05 |
| Başvuru geri çekildi | İşveren | Evet | Hayır | v0.9 |
| İlan son tarihte kapandı / incelemeye alındı | İşveren | Evet | Evet | v0.9 |

E-postalar yalnızca olay türü ve bağlantı içerir; CV içeriği veya işveren notu e-postaya yazılmaz. Şifre sıfırlama ve doğrulama e-postaları kapatılamaz.
