# 01 · 7 Aralık 2026 mevcut durum envanteri

> **Bu belge neyi anlatır?** 7 Aralık ön prototipinde gerçekte neyin çalıştığını, neyin örnek veriyle taklit edildiğini ve neyin hiç olmadığını.
> **Dayanak:** `main` dalı, `e094a82` commit’i. 6 Aralık 2026’da temiz bir klonda lint, birim testleri ve üretim derlemesi çalıştırıldı; ana akışlar gerçek bir tarayıcıda (Chromium, masaüstü 1360 px ve mobil 390 px) tek tek denendi.
> **Önceki belge:** [00 · Başlangıç](00-baslangic.md) · **Sonraki:** [02 · Ürün akışları](02-urun-akislari.md)

---

## 1. Özet

7 Aralık sürümü **tek bir Next.js uygulamasıdır ve bütün veri tarayıcıda durur.** Sunucu tarafı, veritabanı, gerçek hesap, dosya okuma, yapay zekâ, ödeme ve Docker yoktur. Bütün ana ekranlar tasarlanmış, birbirine bağlı ve tıklanabilir. İş kurallarının bir kısmı (eşleştirme, kullanım hakkı, takip, gönderilen sürümün korunması) gerçekten çalışan ve testli fonksiyonlardır. Yapay zekâ ve işveren başvuru tarafı ise örnek veriyle taklit edilir.

| Kontrol | Sonuç |
|---|---|
| Lint | Hatasız |
| Birim testleri | 2 dosya, 9 test, hepsi geçti |
| Üretim derlemesi | Başarılı; 19 rota (bulunamadı sayfası dahil), 3’ü dinamik parametreli |
| Tarayıcı konsolu | Uygulama kaynaklı hata yok |
| 390 px mobil | 17 adresin hiçbirinde yatay taşma yok |

## 2. Durum etiketleri

| Etiket | Anlamı |
|---|---|
| **Doğrulandı** | Kodda var ve 6 Aralık’ta tarayıcıda veya testle denendi; beklendiği gibi çalışıyor |
| **Örnek veriyle çalışıyor** | Ekran ve etkileşim çalışıyor ama veri sabit örnektir veya sonuç taklit edilir |
| **Kısmen** | Bir parçası çalışıyor, bir parçası eksik veya karar verilen davranıştan farklı |
| **Kodda var, denenmedi** | Kod okunarak tespit edildi; bu turda tarayıcıda ayrıca denenmedi |
| **Planlandı** | Repoda yok |

## 3. Veri nerede tutuluyor?

- Bütün ortak veri tarayıcının yerel deposunda, `proofcv-demo-v1` anahtarıyla tek bir kayıt olarak durur ([src/lib/store.ts](../src/lib/store.ts)). Kaydın yapısı `DemoState` tipidir ([src/lib/types.ts](../src/lib/types.ts)): aday profili, plan dönemi, şirketler, ilanlar, tek bir CV, tek bir analiz, takip kayıtları ve son eşleştirme.
- Kayıt yoksa veya şema numarası 1 değilse örnek veriyle ([src/data/seed.ts](../src/data/seed.ts)) yeniden oluşturulur.
- Aynı tarayıcıdaki sekmeler veriyi anında paylaşır. İşveren sekmesinde yayımlanan ilan, aday sekmesine yenilemeden düşer. **Farklı tarayıcılar veya bilgisayarlar veri paylaşmaz.**
- Ekranlar veriyi tek bir okuma kancasıyla alır ve her değişikliği saf bir işlem fonksiyonuyla yapar ([src/lib/actions.ts](../src/lib/actions.ts)). Bu ayrım, 25 Aralık’ta veri katmanının değişmesini kolaylaştırır.
- **İstisna:** işveren tarafındaki başvuru aşamaları, notlar, mülakat tarihleri ve şirket profili değişiklikleri ortak depoya değil, işveren panelinin **sayfa belleğine** yazılır ([src/features/isveren/EmployerStateContext.tsx](../src/features/isveren/EmployerStateContext.tsx)). Sayfa yenilenince kaybolur (tarayıcıda doğrulandı).
- **İstisna:** ilana özel CV taslakları ortak depoya yazılır ama `DemoState` tipinde tanımlı olmayan ek bir alanda tutulur ([src/features/aday/candidateCv.ts](../src/features/aday/candidateCv.ts)). Bu, veri sözleşmesi dışında kalan bir alandır.

### Örnek veri

| Veri | İçerik | Kaynak |
|---|---|---|
| Şirketler | 9 örnek şirket (biri işveren paneli için) | [src/data/seed.ts](../src/data/seed.ts) |
| İlanlar | 15 ilan, hepsi yayında; sektörler: Sağlık, Yazılım, Eğitim, Finans, Tasarım, Lojistik, İnsan Kaynakları; şehirler: İstanbul, Ankara, İzmir | aynı |
| Örnek CV | “Elif Kaya (örnek)”, ebelik öğrencisi, “Ana CV”, sürüm 1, 2 deneyim | aynı |
| Örnek analiz | Genel puan 64, 3 bulgu | aynı |
| Planlar | Ücretsiz (ayda 3 eşleştirme), Pro (örnek; ayda 15; fiyat yok) | aynı |
| İşveren başvuranları | 9 aday; ilanlar: Ebelik Stajı (Doğumhane), Bilgi İşlem Stajyeri, Muhasebe Stajyeri, Hasta Danışma Görevlisi, Kurumsal İletişim Stajyeri | [src/mocks/isveren.ts](../src/mocks/isveren.ts) |
| Aday ekran örnekleri | Profil adımları, etkinlikler, Fix AI öneri metinleri, bildirim örnekleri | [src/mocks/aday.ts](../src/mocks/aday.ts) |
| Açılış metinleri | SSS ve ürün metinleri | [src/mocks/genel.ts](../src/mocks/genel.ts) |

## 4. Özellik envanteri

### 4.1 Genel ekranlar (sahibi: Ömer)

| # | Özellik | Durum | Gerçek davranış | Dayanak |
|---|---|---|---|---|
| G1 | Açılış sayfası | Doğrulandı | Başlık, dönen ürün penceresi (4 sahne), adımlar, özellikler, işveren bandı, güven, SSS, kapanış. Mobilde taşma yok. | [src/features/genel/Landing.tsx](../src/features/genel/Landing.tsx), [UrunEkranlari.tsx](../src/features/genel/UrunEkranlari.tsx) |
| G2 | Kayıt | Örnek veriyle çalışıyor | Aday/işveren seçimi, ad, e-posta. Ekranda “Bu sürümde kaydedilmez” yazar. Aday kısa sorulara, işveren işveren paneline gider. Şifre ve hesap yok. | [src/app/kayit/page.tsx](../src/app/kayit/page.tsx) |
| G3 | Giriş | Kodda var, denenmedi | Şifre yok; “Aday olarak devam et” ve “İşveren olarak devam et” düğmeleri. | [src/app/giris/page.tsx](../src/app/giris/page.tsx) |
| G4 | Kısa sorular | Kısmen | 6 adım çalışıyor: arama durumu → meslek → çalışma türü → şehir ve uzaktan → “İlanlara senin için baktık” (seçilen mesleğe göre) → hedef. **Kaydedilen alanlar yalnızca ad, e-posta, hedef pozisyon, şehir, çalışma türleri ve uzaktan tercihi.** İlk sorunun (arama durumu) ve son sorunun (hedef) cevabı kaydedilmez. | [src/features/genel/Onboarding.tsx](../src/features/genel/Onboarding.tsx); tarayıcıda profil alanları okundu |
| G5 | Profil ve plan koruması | Doğrulandı | Profil yokken aday paneli kısa sorulara, plan yokken plan sayfasına yönlendirir. | [src/components/useCandidateGuard.ts](../src/components/useCandidateGuard.ts) |
| G6 | Plan seçimi | Kısmen | Ücretsiz / Pro (örnek) kartları ve karşılaştırma tablosu çalışır, ödeme yok. **Plan her seçildiğinde dönem o andan yeniden başlar;** kullanılan hak korunur. Karar verilen davranış dönem tarihinin değişmemesidir (bkz. [07 · K-14](07-karar-kaydi.md)). | [src/app/plan/page.tsx](../src/app/plan/page.tsx), `choosePlan` |

### 4.2 Aday paneli (sahibi: Kerem)

| # | Özellik | Durum | Gerçek davranış | Dayanak |
|---|---|---|---|---|
| A1 | Panel çerçevesi | Doğrulandı | 240 px yan menü, mobilde “Aday menüsü”, kalan hak rozeti, kısa yükleniyor iskeleti. | [src/features/aday/CandidateShell.tsx](../src/features/aday/CandidateShell.tsx) |
| A2 | Pano | Doğrulandı | 4 sayaç (profil tamamlama, kaydedilen ilan, başvuru, kalan hak), “Sana uyan ilanlar”, CV puanı, son etkinlikler (örnek). | [src/app/aday/page.tsx](../src/app/aday/page.tsx) |
| A3 | Eşleştirme ve hak | Doğrulandı | Her çalıştırma 1 hak düşer. Ücretsiz planda üç çalıştırmadan sonra düğme devre dışı kalır ve “0 hak kaldı” yazar. Aynı istek kimliği ikinci kez hak düşürmez (testli). Hesaplama hata verirse hak düşmez (kodda). Ebe + Ankara + staj için 7 sonuç. | `runMatching`, [src/lib/match.ts](../src/lib/match.ts), test “aynı istek iki kez hak düşmez” |
| A4 | Yeni ilan uyarısı | Doğrulandı | Son eşleştirmeden sonra yayımlanan uygun ilan için “1 yeni ilan tercihlerine uyuyor. Listeye eklemek için eşleştirmeyi yenile.” Uyarıyı hesaplamak hak harcamaz. | `newJobsSinceMatch` |
| A5 | İlan listesi ve filtreler | Doğrulandı | Arama ve dört filtre (şehir, çalışma türü, çalışma biçimi, sektör); 15 kart; “Kaydet” hak harcamaz. | [src/app/aday/ilanlar/page.tsx](../src/app/aday/ilanlar/page.tsx) |
| A6 | İlan detayı | Doğrulandı | “Neden önerildi?” (yalnızca eşleşen ilanda), görevler, zorunlu şartlar (CV’de var / bilgi eksik), tercih edilenler, benzer ilanlar, kapalı ilan uyarısı, bulunamadı durumu. | [src/app/aday/ilan/[id]/Client.tsx](../src/app/aday/ilan/[id]/Client.tsx) |
| A7 | Platform içi “Başvur” | Planlandı | Detayda başvuru düğmesi yok. Başvuru, Başvurularım’da durum “Başvuruldu” yapılarak temsil edilir. | tarayıcıda kontrol edildi |
| A8 | Başvuru hazırla | Örnek veriyle çalışıyor | Ask AI tarzı soru (örnek) → cevap → Fix AI önerisi (örnek) → kabul → ilana özel CV taslağı; altında CV ve ilan verisinden kurulan örnek ön yazı ve “Kopyala”. Taslağın sürüm geçmişi saklanmaz; aynı kayıt üzerine yazılır. | [src/features/aday/PreparationPreview.tsx](../src/features/aday/PreparationPreview.tsx), [OnYaziOrnegi.tsx](../src/features/aday/OnYaziOrnegi.tsx), [candidateCv.ts](../src/features/aday/candidateCv.ts) |
| A9 | CV Stüdyosu | Örnek veriyle çalışıyor | Örnek CV önizleme, genel puan, bölüm puanları, bulgular; bulguya tıklayınca ilgili metin vurgulanır; Ask AI / Fix AI örnek akışı (cevap, örnek cevabı doldur, atla, kabul et). **Kabul edilen öneri ana CV’yi yerinde değiştirir ve sürüm numarasını artırır; önceki hâl saklanmaz.** | [src/app/aday/cv/page.tsx](../src/app/aday/cv/page.tsx), [CvFindingFlow.tsx](../src/features/aday/CvFindingFlow.tsx), `applyCvSuggestion` |
| A10 | CV yükleme | Örnek veriyle çalışıyor | Dosya seçilir, iskelet gösterilir, örnek analiz açılır; **dosya okunmaz ve saklanmaz.** Kabul edilen türler PDF, DOC ve DOCX; karar yalnızca PDF’tir (bkz. [07 · K-11](07-karar-kaydi.md)). | CV sayfasındaki dosya alanı |
| A11 | Başvurularım | Doğrulandı | Tablo ve kanban; durum menüsü (Kaydedildi, Hazırlanıyor, Başvuruldu, Mülakat, Sonuçlandı). “Başvuruldu”ya ilk geçişte kayda kullanılan CV sürümünün etiketi yazılır (ör. “Ana CV sürüm 1”) ve sonra değişmez. | [src/app/aday/basvurular/page.tsx](../src/app/aday/basvurular/page.tsx), [TrackingViews.tsx](../src/features/aday/TrackingViews.tsx), test “gönderilen CV sürümü sonradan değişmez” |
| A12 | Ayarlar | Kodda var, denenmedi | Sekmeler: Profil, İş arama tercihleri (kısa sorulara geri bağlantı), Plan ve kullanım (kalan hak, dönem), Bildirimler (örnek görünüm). Düzenleme formu yok. | [src/app/aday/ayarlar/page.tsx](../src/app/aday/ayarlar/page.tsx) |

### 4.3 İşveren paneli (sahibi: Murat)

| # | Özellik | Durum | Gerçek davranış | Dayanak |
|---|---|---|---|---|
| I1 | Panel çerçevesi | Doğrulandı | Yan menü, mobil menü, “İlan yayımlamak ücretsiz” rozeti, yeni başvuru sayacı. | [src/app/isveren/layout.tsx](../src/app/isveren/layout.tsx) |
| I2 | Pano | Örnek veriyle çalışıyor | Aktif ilan sayısı ortak depodan; toplam başvuru, grafik ve son başvurular örnek adaylardan; görüntülenme ve yanıt süresi “örnek” etiketli sabit değer. | [src/app/isveren/page.tsx](../src/app/isveren/page.tsx), [ApplicationBarChart.tsx](../src/features/isveren/ApplicationBarChart.tsx) |
| I3 | Yeni ilan sihirbazı | Doğrulandı | 3 adım (temel bilgiler, görevler ve şartlar, önizleme). Eksik alanla ilerlemeye çalışınca “Devam etmek için pozisyon, sektör ve şehir alanlarını doldurun.” “Örnek ilanı doldur”, taslak kaydet, yayımla. | [src/features/isveren/JobWizard.tsx](../src/features/isveren/JobWizard.tsx) |
| I4 | İlan düzenleme | Kodda var, denenmedi | Aynı sihirbaz dolu açılır ve ilanı günceller. | [src/app/isveren/ilan/[id]/Client.tsx](../src/app/isveren/ilan/[id]/Client.tsx) |
| I5 | İlanlarım | Doğrulandı | Tümü / Yayında / Taslak / Kapalı; Kapat, Yayımla, Düzenle. Kapatma takip kaydını silmez (tarayıcıda ve testle). | [src/app/isveren/ilanlar/page.tsx](../src/app/isveren/ilanlar/page.tsx) |
| I6 | Yayımlanan ilanın adaya düşmesi | Doğrulandı (aynı tarayıcı) | Yayımlanan örnek ilan aday tarafında yeni ilan uyarısı üretir; eşleştirme yenilenince listeye girer. | test “işverenin yayımladığı … ilk sıraya çıkar” |
| I7 | Başvurular ve aday detayı | Örnek veriyle çalışıyor | 9 örnek aday, ilan seçici, aşama sekmeleri, gönderilen CV önizlemesi, şart kontrolü, aşama, not, mülakat tarihi. **Değişiklikler sayfa yenilenince kaybolur.** Başvurular ilanlara kimlikle değil başlık metniyle bağlıdır. | [src/app/isveren/basvurular/](../src/app/isveren/basvurular/), [src/mocks/isveren.ts](../src/mocks/isveren.ts), [EmployerStateContext.tsx](../src/features/isveren/EmployerStateContext.tsx) |
| I8 | Şirket profili | Kısmen | Form ve aday görünümü önizlemesi çalışır; **kayıt sayfa belleğindedir, yenilenince kaybolur**; yeni oluşturulan ilanlara yansımaz. | [src/app/isveren/sirket/page.tsx](../src/app/isveren/sirket/page.tsx) |
| I9 | Adayın başvurusunun işverene düşmesi | Planlandı | Adayın takip kaydı ile işverenin başvuru listesi tamamen ayrı veridir. | — |

### 4.4 Altyapı ve dış servisler

| # | Konu | Durum | Not |
|---|---|---|---|
| T1 | Kimlik doğrulama | Planlandı | Paket ve kod yok. |
| T2 | Supabase / PostgreSQL | Planlandı | Paket yok. `.env.example`’da yalnızca boş adres ve anahtar adları var; anahtar adları eski biçimdedir (bkz. [07 · K-06](07-karar-kaydi.md)). |
| T3 | Dosya depolama | Planlandı | — |
| T4 | PDF okuma, CV parçalama (RAG) | Planlandı | Repoda RAG kodu veya entegrasyonu yok. Önceki RAG çalışmasının kodu proje dışında ve paylaşılmıyor; yalnızca mantığı aktarılacak (bkz. [07 · B-01](07-karar-kaydi.md)). |
| T5 | OpenAI | Planlandı | Yalnızca `.env.example`’da değişken adları. |
| T6 | Anlamsal eşleştirme (pgvector) | Planlandı | Bugünkü eşleştirme kelime tabanlıdır ([src/lib/match.ts](../src/lib/match.ts)). |
| T7 | PDF üretimi | Planlandı | — |
| T8 | Ödeme | Planlandı | Plan seçimi ödemesizdir. |
| T9 | Docker | Planlandı | Repoda Docker dosyası yok. |
| T10 | Bildirim, e-posta | Planlandı | Ayarlar’da örnek görünüm. |
| T11 | Yönetici paneli | Planlandı | Yok. |
| T12 | GitHub düzeni | Doğrulandı | `main` + kişi dalları; [CODEOWNERS](../.github/CODEOWNERS) klasör sahiplerini inceleyici atar. Dal koruma kuralları repodan görülemiyor (bkz. [07 · V-09](07-karar-kaydi.md)). |
| T13 | Proje skill’leri | Doğrulandı | [.claude/skills/](../.claude/skills/): frontend-design, webapp-testing, theme-factory. |

### 4.5 Testler

| Dosya | Test | Neyi güvenceye alır |
|---|---|---|
| [src/lib/actions.test.ts](../src/lib/actions.test.ts) | Yalnızca Ankara ve staj ilanlarını listeler | Süzme |
| | Aynı istek iki kez hak düşmez, kota aşılamaz | Tekrar istek ve kota |
| | İşverenin yayımladığı ilan yeni ilan olarak görünür ve ilk sıraya çıkar | İki tarafın ilan paylaşımı, sıralama |
| | Taslak ve kapalı ilan listelenmez, kapatmak takip kaydını silmez | İlan durumları |
| | Gönderilen CV sürümü sonradan değişmez | Sürüm etiketinin kilitlenmesi |
| [src/features/aday/candidateCv.test.ts](../src/features/aday/candidateCv.test.ts) | Taslağı ve hazırlanıyor durumunu birlikte saklar, ana CV’yi korur | İlana özel taslak |
| | Taslağı kendi içeriğinden düzenler ve gönderilen ilk sürüm etiketini korur | Taslak ve etiket |
| | Yayından kaldırılan ilana taslak eklemez | Kapalı ilan |
| | Bulgu başka bir sekmede güncellenmişse eski satırın üzerine yazmaz | Eşzamanlı değişiklik |

Uçtan uca otomatik test repoda yok; 6 Aralık doğrulaması repo dışındaki bir tarayıcı betiğiyle yapıldı.

## 5. Kararla uygulamanın ayrıştığı yerler

| # | Konu | Konuşulan karar | 7 Aralık uygulaması | Gelecek sürümde yön | Sürüm |
|---|---|---|---|---|---|
| F1 | Kısa soru cevapları | Bütün cevaplar profile kaydedilir | Arama durumu ve hedef kaydedilmez | Profil şemasına iki alan eklenir | 25 Aralık |
| F2 | CV sürümü | Her değişiklik yeni ve değişmez sürüm | Ana CV yerinde değişir, numara artar, geçmiş yok | Sürüm kayıtları ayrı tutulur; değişiklik yeni kayıt üretir | 25 Aralık (veri), Mart (Fix AI) |
| F3 | İlana özel taslak | Ana CV’den ayrı, sürümlü CV | Tek taslak, üzerine yazılır, tip dışı alanda | İlana özel CV ayrı kayıt ve kendi sürümleri | 25 Aralık (veri), Nisan (akış) |
| F4 | CV dosya türü | Yalnızca PDF | PDF, DOC, DOCX seçilebilir | Yalnızca PDF | 25 Aralık |
| F5 | Platform başvurusu | Aday sürüm seçip “Başvur”a basar, işveren görür | Durum menüsüyle temsil, işverene düşmez | Başvur penceresi + işveren listesine bağlantı | 25 Aralık |
| F6 | İşveren başvuru verisi | Kalıcı, ilana kimlikle bağlı | Sayfa belleğinde, başlıkla bağlı | Veritabanında, ilan kimliğiyle | 25 Aralık |
| F7 | Şirket profili | Kalıcı, ilanlara yansır | Sayfa belleğinde | Veritabanında | 25 Aralık |
| F8 | Plan değişikliği | Dönem tarihi değişmez | Dönem yeniden başlar | Dönem korunur, limit değişir | 25 Aralık |
| F9 | Kullanılmayan bileşen | — | [src/components/JobForm.tsx](../src/components/JobForm.tsx) hiçbir yerden kullanılmıyor (yerini işveren sihirbazı aldı) | Kaldırılır | 25 Aralık |
| F10 | Ortam değişkeni adları | Publishable anahtar; service role anahtarı uygulamada kullanılmaz | Eski anon anahtar adı ve service role satırı | Adlar güncellenir | 25 Aralık |

## 6. 7 Aralık sunumunda doğru anlatılması gerekenler

- Veriler tarayıcıda; farklı bilgisayarlar veriyi paylaşmaz.
- Analiz, Ask AI, Fix AI ve ön yazı **örnek akıştır**; model bağlı değildir.
- İşveren tarafındaki başvurular örnek adaylardır; adayın başvurusu henüz işverene düşmez.
- Eşleştirme kelime tabanlıdır ve gerçekten çalışır; hak kuralı gerçekten çalışır.
