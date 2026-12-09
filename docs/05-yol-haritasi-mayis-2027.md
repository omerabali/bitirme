# 05 · Mayıs 2027 yol haritası

> **Bu belge neyi anlatır?** 25 Aralık’tan Mayıs 2027 finaline kadarki ara sürümleri: her sürümün amacı, kapsamı, bağımlılıkları, üç kişinin paralel işi ve birleşme sırası, kabul ölçütleri ve teslimi. Dış bağımlılıklar gecikirse çekirdek akışı ayakta tutacak yedek yollar.
> **Varsayım V-01:** Final sunumunun kesin günü bilinmiyor; sistem **3 Mayıs 2027**’de sunuma hazır olacak şekilde planlandı. Tarih öğrenilince bu belge güncellenir.
> **Önceki:** [04 · 25 Aralık sürümü](04-surum-25-aralik.md) · **Sonraki:** [06 · Çalışma düzeni](06-calisma-duzeni-ve-dogrulama.md)

---

## 1. Sürüm çizelgesi

| Sürüm | Ad | Tarih | Kullanıcı için yeni çalışan akış |
|---|---|---|---|
| v0.1 | Ön prototip | 7 Ara 2026 | Bütün ekranlar örnek veriyle (tamamlandı) |
| v0.2 | Gerçek veri | 25 Ara 2026 | Gerçek hesap, kalıcı veri, iki tarafın bağlanması ([04](04-surum-25-aralik.md)) |
| — | Sınav ve ara | 26 Ara – 17 Oca | Yalnızca hata düzeltme (V-05) |
| v0.3 | CV okuma | 28 Şub 2027 | PDF yükle → bilgiler çıkar → doğrula → CV hazır |
| v0.4 | Analiz ve iyileştirme | 28 Mar 2027 | Gerçek analiz; Ask AI ve Fix AI; onaylı değişiklik yeni sürüm |
| v0.5 | Anlamsal eşleştirme ve ilana özel belge | 18 Nis 2027 | Anlamsal sıralama ve gerekçe; “Bunlar da ilgini çekebilir”; ilana özel CV, ön yazı ve PDF; dış ilan ve dış başvuru |
| v0.9 | Sunum adayı | 30 Nis 2027 | Ödeme (deneme ortamı veya demo), bildirimler, moderasyon, KVKK, hesap silme, dağıtım, pilot |
| v1.0 | Final | 3 May 2027 (V-01) | Donmuş sürüm, pilot sonuçları, rapor ve sunum |

## 2. Tamamlanma oranı

Proje dokuz iş paketine bölündü ve ağırlıklandırıldı. Tablo her sürümün sonunda paketin ne kadarının biteceğini gösterir.

| İş paketi | Ağırlık | v0.1 | v0.2 | v0.3 | v0.4 | v0.5 | v0.9 |
|---|---|---|---|---|---|---|---|
| Arayüz ve bütün ekranlar | 15 | %60 | %95 | %97 | %98 | %99 | %100 |
| Altyapı: hesap, veri, RLS, depolama, dağıtım | 12 | %0 | %85 | %90 | %92 | %95 | %100 |
| İlan yaşam döngüsü ve işveren paneli | 10 | %30 | %85 | %88 | %90 | %95 | %100 |
| Başvuru, sürüm ve takip | 8 | %15 | %70 | %75 | %78 | %90 | %100 |
| CV oluşturma ve yükleme (okuma dahil) | 12 | %5 | %30 | %85 | %90 | %95 | %98 |
| CV analizi, Ask AI, Fix AI | 20 | %0 | %0 | %5 | %85 | %90 | %95 |
| Eşleştirme | 10 | %20 | %40 | %40 | %45 | %95 | %98 |
| İlana özel belge ve PDF | 6 | %0 | %10 | %10 | %15 | %90 | %97 |
| Plan, kredi, ödeme | 3 | %20 | %50 | %50 | %70 | %75 | %100 |
| Test, pilot, rapor | 4 | %5 | %20 | %30 | %45 | %60 | %85 |
| **Toplam (ağırlıklı)** | **100** | **≈ %17** | **≈ %49** | **≈ %59** | **≈ %78** | **≈ %92** | **≈ %98** |

v1.0 kalan %2’yi (pilot raporu, final belgeleri, sunum) kapatır.

## 3. Sürümler

### v0.3 · CV okuma — 28 Şubat 2027

| Başlık | İçerik |
|---|---|
| **Amaç** | Aday PDF CV’sini yükler; sistem bilgileri bölüm ve kayıt bazında çıkarır; aday kontrol edip kaydeder ve CV’si hazır olur. |
| **Kapsam** | Python CV servisi (Docker imajı, K-20) ve servis sözleşmesi (S-12); örnek sağlayıcı; metin çıkarma, bölümleme, kayıt bütünlüğünü koruyan parçalama, alan yerleştirme ve alan güveni; doğrulama ekranı (düşük güvenli alanlar işaretli); taranmış PDF mesajı; “mevcut CV’nin yeni sürümü olarak kaydet”; şablon seçimi (önizlemede); başvuru anındaki ilan kopyası ve ilan düzenleme uyarısı (K-26); başvuru sonucu (olumlu/olumsuz); ilan sınırları (V-16); migration 4. |
| **Sonraya** | Analiz ve öneri (v0.4); PDF çıktısı (v0.5); OCR (E-01). |
| **Bağımlılıklar** | v0.2 tamam; RAG mantığının yeniden yazılması (B-01); servis için barındırma kararı yalnızca v0.9’da gerekir (yerelde Docker ile çalışır). |
| **Ekip işi** | **Ömer** — G3-01 servis sözleşmesi ve örnek sağlayıcı (ilk hafta, Kerem’in önünü açar) · G3-02 Python servisi: çıkarma, bölümleme, parçalama · G3-03 migration 4 ve okuma sunucu işlemi · G3-04 uydurma PDF CV seti (10 CV, 5 meslek, en az 2 taranmış). **Kerem** — A3-01 yükleme → okuma → doğrulama ekranı (örnek sağlayıcıyla başlar) · A3-02 düşük güven işaretleri ve alan düzeltme · A3-03 şablon seçimi ve önizleme. **Murat** — I3-01 başvuru anındaki ilan kopyası ve düzenleme uyarısı · I3-02 olumlu/olumsuz sonuç ve adaya nazik gösterim (Kerem’le ortak metin) · I3-03 ilan sınırları · I3-04 işveren akışının uçtan uca testleri. |
| **Birleşme sırası** | G3-01 → (A3-01 ‖ G3-02) → G3-03 → A3-02; Murat’ın paketleri bağımsız, her biri ayrı PR. |
| **Kabul** | Normal: metinli PDF’lerin en az 8’inde ad, e-posta, deneyim kayıtları doğru çıkıyor; doğrulama sonrası sürüm 1. Hata: taranmış PDF anlaşılır mesaj; servis kapalıyken “okunamadı, formla devam et”; 60 sn zaman aşımı. Erişim: başka adayın dosyası okunamıyor; servis dışarıdan çağrılamıyor. Tekrar: aynı dosya ikinci kez okunmaz, önceki sonuç gelir. |
| **Teslim** | Gösterim: metinli ve taranmış birer PDF ile akış. Test: alan doğruluk tablosu (10 CV), birim + uçtan uca. Bilinen eksikler: analiz örnek; OCR yok. |

### v0.4 · Analiz ve iyileştirme — 28 Mart 2027

| Başlık | İçerik |
|---|---|
| **Amaç** | Aday CV’sinin gerçek analizini alır; bulgulara tıklar; Ask AI sorularını cevaplar; Fix AI önerilerini inceler, düzenler, onaylar veya atlar; onaylananlar yeni sürüm olur ve ilgili bölüm yeniden değerlendirilir. |
| **Kapsam** | Kurallı kontroller; model değerlendirmesi (bölüm + bütünlük, [03 · 8](03-teknik-tasarim.md#8-yapay-zekâ-veri-ilkeleri-ve-analiz)); ATS sonucu; bulgu durum makinesi; Ask AI; Fix AI ve dayanak denetimi; onay → yeni sürüm (S-23) ve kısmi analiz; rezervasyonlu kredi ve iade işi; bütün özellikler için kalan hak; istem dosyaları ve sürümleri; maliyet izleme; migration 5. |
| **Sonraya** | İlana özel akışta Ask/Fix (v0.5); bildirimler (v0.9). |
| **Bağımlılıklar** | v0.3; OpenAI anahtarı ve bütçe (B-02); örnek değerlendirme seti. |
| **Ekip işi** | **Ömer** — G4-01 kurallı kontroller (model gerektirmez; B-02 gecikse de ilerler) · G4-02 model değerlendirmesi ve yapılandırılmış çıktı · G4-03 Ask/Fix motoru ve dayanak denetimi · G4-04 rezervasyon fonksiyonları, iade işi, migration 5. **Kerem** — A4-01 CV Stüdyosu’nun gerçek analize bağlanması (örnek analizle başlar) · A4-02 bulgu ve öneri durum akışı, “yapmadım”, toplu kaydet · A4-03 temel sürüm eskidiğinde uyarı · A4-04 Ayarlar’da özellik bazında kalan hak. **Murat** — I4-01 değerlendirme seti: 20 uydurma CV, 30 uydurma ilan, en az 5 meslek, her meslekte bir yazılım dışı örnek · I4-02 uzman değerlendirme tablosu ve ölçüm raporu · I4-03 işveren aday detayında şart kontrolünün gönderilen sürüme ve başvuru anındaki ilan kopyasına göre hesaplanması. |
| **Birleşme sırası** | G4-04 (kredi) → G4-01 → G4-02 → G4-03; A4-01 G4-02’den sonra veriye bağlanır; I4-01 en erken (ilk hafta), çünkü G4-02 ve G4-03 onunla ölçülür. |
| **Kabul** | Normal: analiz 30 sn içinde; öneri kabulü yeni sürüm, eski sürüm aynı. Hata: model hatasında hak iade ve mesaj; denetimi geçemeyen öneri gösterilmiyor. Erişim: işveren hiçbir analiz ve öneriyi göremiyor. Tekrar: aynı sürümün analizi ikinci kez hak düşürmüyor; aynı istek tek öneri. Ölçüm: denetimden geçen önerilerde doğrulanmamış yeni iddia %0; uzman “faydalı” oranı ≥ %70. |
| **Teslim** | Gösterim: Elif Kaya (örnek) CV’si → analiz → Ask → Fix → kabul → puan değişimi. Test: ölçüm raporu, birim (denetim), uçtan uca. Bilinen eksikler: eşleştirme kelime tabanlı; ilana özel akış elle. |

### v0.5 · Anlamsal eşleştirme ve ilana özel belge — 18 Nisan 2027

| Başlık | İçerik |
|---|---|
| **Amaç** | Aday anlamsal olarak sıralanmış ilanları ve güçlü gerekçeleri görür; az sonuç varsa esnetilmiş öneriler; bir ilan için yapay zekâ destekli ilana özel CV, ön yazı ve PDF hazırlar; dış ilan ekleyip dış başvurusunu kaydeder. |
| **Kapsam** | pgvector, CV ve ilan parçaları, embedding işi; eşleştirme sürüm 2 ([03 · 9](03-teknik-tasarim.md#9-eşleştirme)); şart durumu “kısmen”; “Bunlar da ilgini çekebilir”; ilana özel CV akışı (S-25) ve ön yazı (S-26); PDF üretimi ve şablonlar (S-27); dış ilan ekleme (S-35) ve “Başvurdum” (S-36); işveren tarafında ön yazı ve PDF indirme; migration 6. |
| **Sonraya** | Otomatik dış kaynak (E-03). |
| **Bağımlılıklar** | v0.4 (Ask/Fix motoru); embedding modeli kararı (V-08); PDF üretim yaklaşımı (V-13). |
| **Ekip işi** | **Ömer** — G5-01 parçalar, vektörler, embedding işi · G5-02 eşleştirme sürüm 2 ve gerekçe denetimi · G5-03 ilana özel CV motoru (ilan özeti, eşleme, soru ve öneri) · G5-04 PDF üretimi. **Kerem** — A5-01 ilana özel CV ve ön yazı ekranları (G5-03’ün sözleşmesiyle örnek veriyle başlar) · A5-02 PDF şablon seçimi ve indirme · A5-03 dış ilan ekleme ve dış başvuru akışı · A5-04 “Bunlar da ilgini çekebilir” bölümü. **Murat** — I5-01 işveren aday detayında ön yazı ve PDF · I5-02 eşleştirme ölçümü (ilk 5 oranı, sürüm 1 ile karşılaştırma) · I5-03 şart durumunun işveren tarafında üç seviyeli gösterimi. |
| **Birleşme sırası** | G5-01 → G5-02 → A5-04; G5-03 → A5-01 → A5-02 ↔ G5-04; A5-03 bağımsız; I5-02, G5-02 birleşince. |
| **Kabul** | Normal: ölçümde sürüm 2’nin ilk 5 oranı sürüm 1’den yüksek; ilana özel CV ana CV’yi değiştirmiyor; PDF’te metin seçilebilir ve Türkçe karakterler doğru. Hata: PDF üretimi hatasında veri korunuyor ve hak iade; embedding eksikse sürüm 1 sıralamasına düşülüyor. Erişim: dış-manuel ilan yalnızca ekleyene görünüyor; işveren yalnızca başvuruya eklenen ön yazıyı görüyor. Tekrar: aynı ilan için ikinci “Başvuru hazırla” mevcut CV’yi açıyor ve hak düşürmüyor. |
| **Teslim** | Gösterim: ebelik ve yazılım ilanında anlamsal gerekçe; ilana özel CV + ön yazı + PDF; dış ilan ve dış başvuru. Test: ölçüm raporu, uçtan uca. Bilinen eksikler: ödeme, bildirim, moderasyon. |

### v0.9 · Sunum adayı — 30 Nisan 2027

| Başlık | İçerik |
|---|---|
| **Amaç** | Sistem gerçek kullanıcıya açılabilecek hâldedir: ödeme ile Pro, bildirimler, ilan şikâyeti ve moderasyon, KVKK metinleri ve açık rıza, hesap silme ve veri indirme, dağıtılmış ortam, küçük bir pilot. |
| **Kapsam** | Ödeme deneme ortamı veya demo modu (S-39, S-40); uygulama içi bildirimler (S-43); şikâyet ve moderasyon (S-37, [02 · 9](02-urun-akislari.md#9-yönetici-moderasyon-akışı)); başvuru geri çekme (S-38); son tarih, temizlik işleri; gerçek görüntülenme ve yanıt süresi; denetim kaydı; aydınlatma ve yapay zekâ için açık rıza; hesap silme ve veri indirme (S-45, S-46); e-posta değiştirme; pilot/üretim ortamı ve dağıtım (V-15); migration 7. |
| **Sonraya** | E-posta özetleri (E-05, zaman kalırsa); otomatik dış kaynak (E-03, izin gelirse). |
| **Bağımlılıklar** | Ödeme sağlayıcısı deneme hesabı (B-03); e-posta sağlayıcısı (B-06); dağıtım hesabı (B-08); pilot kullanıcılar (B-07); KVKK görüşü (V-11). |
| **Ekip işi** | **Ömer** — G9-01 ödeme ve demo modu · G9-02 bildirim altyapısı ve denetim kaydı · G9-03 KVKK metinleri, rıza, hesap silme ve veri indirme · G9-04 üretim ortamı, dağıtım, migration 7, zamanlanmış işler. **Kerem** — A9-01 aday bildirimleri ve Ayarlar → Bildirimler · A9-02 Ayarlar → Hesap (indir, sil) ve rıza ekranı · A9-03 ilanı bildir, başvuru geri çek. **Murat** — I9-01 işveren bildirimleri ve menü sayaçları · I9-02 görüntülenme sayacı ve yanıt süresi · I9-03 incelemeye alınan ilan görünümü, geri çekilen başvuru görünümü · I9-04 pilot planı ve gözlem formu (üçü birlikte yürütür). |
| **Birleşme sırası** | G9-04 (üretim ortamı) ilk hafta; G9-02 → A9-01 ‖ I9-01; G9-03 → A9-02; G9-01 bağımsız; 27 Nisan’da özellik dondurma. |
| **Kabul** | Normal: deneme kartıyla Pro açılıyor ve limitler artıyor; Mülakat aşaması adaya bildirim düşürüyor. Hata: ödeme başarısızsa ücretsiz plan sürüyor; aynı ödeme bildirimi iki kez işlenmiyor; sağlayıcı yoksa demo modu “demo” işaretiyle çalışıyor. Erişim: işveren şikâyet edenin kimliğini göremiyor; hesap silinince aday verisi ve dosyaları gerçekten siliniyor; pilot verisine yalnızca Ömer erişiyor. Pilot: en az 5 öğrenci uçtan uca akışı tamamlıyor. |
| **Teslim** | Gösterim: dağıtılmış adreste tam akış. Test: tam yetki senaryoları üretimde; uçtan uca; pilot gözlem özeti. Bilinen eksikler: E-01…E-09. |

### v1.0 · Final — 3 Mayıs 2027 (V-01)

| Başlık | İçerik |
|---|---|
| **Amaç** | Sunuma hazır, donmuş sürüm. |
| **Kapsam** | Yalnızca hata düzeltme; pilot bulgularına göre küçük metin ve akış düzeltmeleri; final raporu, sunum ve yedek ekran kaydı; belgelerin son hâli. |
| **Ekip işi** | Ömer: rapor ve mimari bölümü, sunum akışı. Kerem: aday akışı gösterimi, kullanıcı kılavuzu (aday). Murat: işveren akışı gösterimi, kullanıcı kılavuzu (işveren), ölçüm sonuçlarının rapora işlenmesi. |
| **Kabul** | Tam akış dağıtılmış adreste ve yerelde çalışıyor; bütün testler geçiyor; belgeler kodla tutarlı ([06 · 9](06-calisma-duzeni-ve-dogrulama.md#9-yeni-ajan-kontrol-listesi)). |
| **Teslim** | Gösterim senaryosu: aday kaydı → PDF yükleme ve doğrulama → analiz, Ask/Fix → anlamsal eşleştirme ve gerekçe → ilana özel CV ve ön yazı → başvuru → işveren aşama değişikliği → bildirim → Pro ödeme (deneme/demo). |

## 4. Dış bağımlılık gecikirse

| Bağımlılık | Gecikirse çekirdek akış nasıl ayakta kalır | Gerçek bağlantıya geçiş |
|---|---|---|
| **RAG mantığı / Python servisi (B-01)** | CV formu her zaman çalışır. Servis yerine örnek sağlayıcı veya yalnızca düz metin çıkaran basit okuyucu: aday metni görür ve alanlara kendisi yerleştirir. | Sözleşme (S-12) aynı; yalnızca sağlayıcı değişir. |
| **OpenAI (B-02)** | Kurallı kontroller gerçek analiz olarak çalışır; model gerektiren bulgular ve Ask/Fix “Örnek” rozetiyle örnek akışta kalır; eşleştirme sürüm 1 sürer; ön yazı şablonla kurulur. | Model katmanı açılır; ekranlar değişmez. |
| **Ödeme sağlayıcısı (B-03)** | **Demo ödeme modu:** kendi taklit ödeme sayfamız, “Bu bir demo ödemesidir” uyarısı, kart bilgisi istenmez; Pro sunucuda “demo” kaynaklı dönemle açılır. Plan, dönem ve kredi mantığı gerçek ödemeyle birebir aynıdır. | Yalnızca S-39’un yönlendirdiği adres ve S-40’ın imza doğrulaması değişir. |
| **Dış ilan kaynağı izni (B-04)** | Yalnızca aday tarafından elle eklenen dış ilan. Sunumda dış ilan, elle ekleme akışıyla gösterilir. | İzin gelirse otomatik kaynak ayrı iş paketi olarak eklenir (E-03); kopya kontrolü ve kapanan ilan yönetimi dahil. |
| **E-posta sağlayıcısı (B-06)** | Yalnızca uygulama içi bildirim; doğrulama ve şifre sıfırlama için Supabase’in hazır servisi (düşük sınır). | Sağlayıcı bağlanır. |
| **Dağıtım hesabı (B-08)** | Sunum yerelde üretim derlemesiyle; pilot ekip içi. | — |
| **Pilot kullanıcılar (B-07)** | Ekip içi kullanılabilirlik testi ve uydurma örnek setle ölçüm. | — |

## 5. Riskler

| Risk | Erken uyarı | Önlem |
|---|---|---|
| Kritik yol (Ömer) tıkanır | Sürümün ilk haftasında sözleşme PR’ı yok | Her sürümde Ömer’in ilk paketi “sözleşme + örnek sağlayıcı”; Kerem ve Murat örnek veriyle ilerler |
| Yapay zekâ kalitesi düşük | Ölçümde “faydalı” < %70 | İstemleri örnek setle yinele; kurallı kontrollere ağırlık ver |
| Maliyet | Aylık eşik uyarısı | Hak limitleri, hız sınırı, kısa istemler |
| Sınav ve proje haftaları | Sürüm ortasında ilerleme %30’un altında | Kapsamı sürüm ortasında daralt; sonraki sürüme taşı ve karar kaydına yaz |
| RLS hatası | Yetki senaryosu kırılır | Her migration’da senaryolar; politikalar tek yerde |
| Final tarihi erkene çekilir | Bölüm duyurusu | v0.5 tek başına sunulabilir durumda; v0.9’un ödeme ve moderasyon paketleri en önce kesilir |
