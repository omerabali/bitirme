# 06 · Ekip çalışma düzeni ve doğrulama planı

> **Bu belge neyi anlatır?** GitHub’da görevlerin nasıl tutulduğunu, dal ve PR düzenini, ortak dosya ve migration koordinasyonunu, ajanlarla çalışmayı, haftalık ritmi, sürüm testlerini ve bir sürümün nasıl yayımlandığını.
> **Önceki:** [05 · Yol haritası](05-yol-haritasi-mayis-2027.md) · **Sonraki:** [07 · Karar kaydı](07-karar-kaydi.md)

---

## 1. Roller ve sahiplik

| Kişi | GitHub | Rol | Yazabildiği yerler |
|---|---|---|---|
| Ömer (Kişi 1) | `omerabali` | Proje sorumlusu; ortak sözleşmeler, veri modeli, migration, RLS, kredi, yapay zekâ ve CV servisi, entegrasyon | Genel sayfalar ve `src/features/genel/`, `src/mocks/genel.ts` + **ortak alanlar:** `src/lib/`, `src/data/`, `src/components/`, `src/app/globals.css`, `src/app/layout.tsx`, `src/proxy.ts`, `package.json`, `supabase/`, `docs/`, Python servisi |
| Kerem Yıldız (Kişi 2) | `yldz1kerem` | Aday paneli | `src/app/aday/`, `src/features/aday/`, `src/mocks/aday.ts` |
| Murat Aydoğan (Kişi 3) | `murataydogan` | İşveren paneli | `src/app/isveren/`, `src/features/isveren/`, `src/mocks/isveren.ts` |

[CODEOWNERS](../.github/CODEOWNERS) bu sahipliği PR’larda otomatik inceleyici olarak uygular. Her panelin veritabanı işlemleri kendi klasöründeki sunucu dosyasında durur; ortak işlemler (oturum, plan, kredi, eşleştirme, başvuru fonksiyonu) `src/lib/`’dedir.

**Tek sorumlu kuralı (K-19):** ortak veri sözleşmesi, ortak ilan ve başvuru tanımı, migration, RLS ve ortak bileşenler yalnızca Ömer tarafından değiştirilir. Aday ve işveren tarafı aynı tanımları kullanır.

## 2. GitHub’da görevler

| Unsur | Kural |
|---|---|
| Görev | Her iş paketi bir GitHub görevi (issue). Başlık iş paketi kimliğiyle başlar: “A2-03 CV oluşturma formu”. Gövdede: kullanıcıya etkisi, değişecek yerler, bekler, teslim eder, kabul ölçütü ([04](04-surum-25-aralik.md) ve [05](05-yol-haritasi-mayis-2027.md) tablolarından kopyalanır) |
| Kilometre taşı | Her sürüm bir kilometre taşı: v0.2, v0.3, v0.4, v0.5, v0.9, v1.0 |
| Etiketler | `genel`, `aday`, `isveren` (alan); `sema-talebi` (migration isteği); `sozlesme` (ortak tip/tanım isteği); `celiski` (belge–kod çelişkisi); `hata`; `engel` (başka işi bekliyor) |
| Pano | GitHub Projects: Yapılacak → Sürüyor → İncelemede → Bitti |
| Bağımlılık | Görev gövdesinde “Bekler: G2-04” satırı; bekleyen görev `engel` etiketi alır |
| Şema veya sözleşme isteği | `sema-talebi` veya `sozlesme` etiketiyle; hangi alan, neden, hangi ekran. Ömer en geç iki gün içinde yanıtlar |

## 3. Dal, commit ve PR

| Kural | Açıklama |
|---|---|
| Dallar | `main` her zaman çalışır. Dal adı kişi önekiyle: `kisi1/…`, `kisi2/…`, `kisi3/…` (ör. `kisi2/a2-03-cv-formu`) |
| Güne başlama | `main` çekilir, kendi dala birleştirilir |
| Commit mesajı | Türüyle başlar: `feat(aday):`, `fix(isveren):`, `style(genel):`, `docs:`, `chore:`; ardından Türkçe kısa açıklama |
| PR | `main`’e; başlıkta iş paketi kimliği; açıklamada ne değişti, hangi kabul senaryosu nasıl denendi, ekran görüntüsü (masaüstü + 390 px), ilgili çelişki satırı varsa kimliği |
| İnceleme | CODEOWNERS sahibi + en az bir onay; ortak dosya değiştiyse Ömer’in onayı şart |
| Kontrol listesi | [04 · 6.5](04-surum-25-aralik.md#65-pr-incelemesinde-kontrol-edilecekler) |
| Birleştirme sırası | Birden çok dal aynı gün birleşecekse önce ortak dosyaları içeren (Ömer), sonra paneller; her birleştirmeden sonra derleme |
| Doğrudan gönderim | `main`’e yok (V-09) |
| Geri alma | Bozan PR geri alınır (revert), düzeltme yeni PR’la gelir; geçmiş yeniden yazılmaz |

## 4. Migration koordinasyonu

1. İhtiyaç sahibi `sema-talebi` görevi açar.
2. Ömer migration dosyasını yazar ([03 · 10](03-teknik-tasarim.md#10-migration-ve-şema-koordinasyonu)), ortak geliştirme projesine uygular, yetki senaryolarını çalıştırır, tipleri yeniden üretir.
3. Migration + tipler + gerekirse dönüştürücü değişikliği **tek PR**.
4. PR birleşince ekip kanalına “şema değişti, main’i çek”.
5. v0.9’dan itibaren üretim ortamına yalnızca sürüm yayımlanırken uygulanır.
6. Panelden elle şema değişikliği yapılmaz; uygulanmış migration düzenlenmez.

## 5. Ajanlarla çalışma

| Konu | Kural |
|---|---|
| İlk okuma | [00 · Başlangıç](00-baslangic.md) okuma sırası |
| Görev bulma | GitHub panosunda kendi alanındaki, `engel` etiketi olmayan, kilometre taşı en yakın görev; yoksa [04](04-surum-25-aralik.md) veya [05](05-yol-haritasi-mayis-2027.md) tablosundaki sıradaki paket |
| Plan | Ajan önce planını madde madde yazar ve geliştiricinin onayını alır; sonra uygular |
| Sınır | Ajan yalnızca geliştiricinin klasörlerine yazar; ortak dosya gerekiyorsa `sozlesme` veya `sema-talebi` görevi önerir |
| Çelişki | Belge–kod veya belge–belge çelişkisinde [07 · 5](07-karar-kaydi.md#5-açık-çelişkiler)’e satır ekler, varsayımla devam eder, PR’da satır kimliğini yazar |
| Skill’ler | Yeni ekran veya görsel düzeltmede `frontend-design`; PR öncesi tarayıcı ve 390 px kontrolünde `webapp-testing`; tema denemesinde `theme-factory` ([.claude/skills/README.md](../.claude/skills/README.md)) |
| Kontrol raporu | Paket bitince ajan şu biçimde rapor verir: görev tablosu (tamam / eksik / kısmen + kanıt), sorunlar önem sırasıyla, komut sonuçları, tek cümlelik karar. Rapor Ömer’le paylaşılır |
| Sorumluluk | Ajan yazsa da sorumlu geliştiricidir |

## 6. Haftalık ritim

| Gün | Ne |
|---|---|
| Pazartesi | 15 dakikalık plan: haftanın görevleri, engeller, şema/sözleşme istekleri |
| Çarşamba | Ortak sözleşme PR’ları birleşir (varsa) |
| Cuma | Haftalık birleştirme; `main` üzerinde ortak deneme; açık çelişkilerin çözümü (Ömer) |
| Sürümden 3 gün önce | Özellik dondurma |
| Sürüm günü | Etiket ve sürüm notu (bölüm 8) |

## 7. Sürüm testleri

### 7.1 Test türleri

| Tür | Ne | Ne zaman |
|---|---|---|
| Lint, birim testleri, üretim derlemesi | Kod kalitesi ve saf iş kuralları | Her PR |
| Yetki senaryoları | Aşağıdaki tablo; iki aday + bir işveren test hesabıyla | Her migration; sürümden önce tam tur |
| Uçtan uca | Ana akışlar tarayıcıda (Playwright, v0.2’den itibaren repoda) | Haftalık ve sürümden önce |
| Görsel ve mobil | 390 px’te taşma yok, konsolda hata yok, odak görünür | Her PR |
| Yapay zekâ ölçümü | Örnek set ([05 · v0.4](05-yol-haritasi-mayis-2027.md)) | Her istem veya model değişikliği |
| Pilot | Gerçek öğrencilerle görevli deneme | v0.9 |

### 7.2 Yetki senaryoları (v0.2 temel seti)

| # | Senaryo | Beklenen |
|---|---|---|
| Y1 | Kayıt | Aday → profil + aday profili; işveren → yalnızca profil |
| Y2 | İşveren ikinci şirket açar | Reddedilir |
| Y3 | İşveren başka şirkete ilan ekler | Reddedilir |
| Y4 | Görevsiz/şartsız ilan yayımlanır | Reddedilir |
| Y5 | İlan silinir / rol değiştirilir | Yetki yok |
| Y6 | Aday ilanlara bakar | Yalnızca yayındakiler (+ kendi takip ettiği kapanmışlar) |
| Y7 | Aday şirket açar | Reddedilir |
| Y8 | Aynı istekle iki eşleştirme | 1 hak |
| Y9 | Ücretsiz planda 4. eşleştirme | “Hak bitti” |
| Y10 | Dönem ortası Pro’ya geçiş | Dönem aynı, limit 15, kullanılan korunur |
| Y11 | Kullanım kaydı doğrudan değiştirilir | Yetki yok |
| Y12 | CV iki kez kaydedilir; sürüm değiştirilmeye çalışılır | Sürüm 1 ve 2; değişiklik reddedilir |
| Y13 | Başvuru | Başvuru + takip “Başvuruldu” + sürüm kilidi |
| Y14 | Aynı ilana ikinci başvuru; gönderilen sürümü değiştirme; başvurulu takip kaydını silme | Reddedilir / etkisiz |
| Y15 | Başkasının klasörüne dosya yükleme | Reddedilir |
| Y16 | İkinci aday birincinin verisini sorgular | Kendi profili dışında hiçbir satır yok |
| Y17 | İkinci aday başkasının sürümüyle başvurur | Reddedilir |
| Y18 | İşveren başvuruyu görür | Aday adı + yalnızca gönderilen sürüm |
| Y19 | İşveren aşamayı Mülakat yapar | Adayın takibi “Mülakat” + tarih |
| Y20 | İşveren gönderilen sürümü değiştirir / plan seçer | Reddedilir |

Sonraki sürümlerde eklenecekler: işveren hiçbir analiz/öneriyi göremez (v0.4); dış-manuel ilan yalnızca ekleyene görünür (v0.5); işveren şikâyet edenin kimliğini göremez, hesap silme gerçekten siler (v0.9).

### 7.3 Sürüm kabul senaryoları

| Sürüm | Kabul senaryoları |
|---|---|
| v0.2 | [04 · 3](04-surum-25-aralik.md#3-uçtan-uca-çalışacak-senaryolar) U1–U12 |
| v0.3 – v1.0 | [05 · 3](05-yol-haritasi-mayis-2027.md#3-sürümler) her sürümün “Kabul” satırı |

## 8. Sürüm yayımlama

1. Özellik dondurma (sürümden 3 gün önce).
2. Tam test turu: lint, birim, yetki senaryoları, uçtan uca, 390 px, (varsa) yapay zekâ ölçümü.
3. [01 · Mevcut durum](01-durum-7-aralik.md) belgesi yeni sürüm için kopyalanıp güncellenir (ör. “Durum · v0.2”) ya da aynı belgeye yeni bölüm eklenir.
4. `main` üzerinde sürüm etiketi (v0.2 gibi) ve GitHub sürüm notu: yeni akışlar, bilinen eksikler, migration listesi.
5. (v0.9’dan itibaren) migration’lar üretime uygulanır, uygulama dağıtılır.
6. Gösterim provası ve yedek ekran kaydı.

## 9. Yeni ajan kontrol listesi

Bir ajan veya yeni geliştirici aşağıdaki soruların hepsini belgelerden cevaplayabiliyorsa başlayabilir:

| Soru | Cevabın yeri |
|---|---|
| ProofCV ne yapıyor, kimin için? | [00 · 1](00-baslangic.md) |
| 7 Aralık’ta gerçekte ne hazır, ne örnek? | [01 · 4](01-durum-7-aralik.md) |
| Çalışacağım ekran nereden gelinir, ne yapar, hata ve tekrar durumunda ne olur? | [02](02-urun-akislari.md) ilgili bölüm |
| Hangi veriyi okuyup yazıyorum, kim erişebilir? | [03 · 4–5](03-teknik-tasarim.md) |
| Çağıracağım işlemin girdisi, çıktısı, hatası, tekrarı ne? | [03 · 7](03-teknik-tasarim.md#7-modül-sözleşmeleri) |
| Hangi görevden başlıyorum, neyi bekliyorum, kime ne teslim ediyorum? | [04 · 6](04-surum-25-aralik.md) veya [05 · 3](05-yol-haritasi-mayis-2027.md) + GitHub panosu |
| Ortak bir şeye ihtiyacım var; kime, nasıl? | Bu belge bölüm 2 ve 4 |
| Bir çelişki buldum; nereye yazarım? | [07 · 5](07-karar-kaydi.md#5-açık-çelişkiler) |
| İşim bitti; nasıl doğrularım? | Bu belge bölüm 3 ve 7 |
