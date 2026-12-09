# Supabase kurulumu (v0.2)

Bu klasör veritabanının tek kaynağıdır: tablolar, güvenlik kuralları (RLS), işlemler ve örnek veri burada. Panelden elle tablo veya kural değiştirilmez; her değişiklik yeni bir migration dosyasıdır (docs/03 bölüm 10). Şemayı yalnızca Ömer değiştirir.

## İçerik

| Dosya | Ne yapar |
|---|---|
| `migrations/20261209120000_temel_sema.sql` | Değer listeleri ve 14 tablo, indeksler, değişmezlik tetikleyicileri |
| `migrations/20261209120100_yetki_ve_islemler.sql` | Kayıt tetikleyicisi, RLS politikaları, sütun izinleri, iş kuralı tetikleyicileri; `choose_plan`, `remaining_usage`, `record_match_run`, `save_cv_version`, `apply_to_job` işlemleri |
| `migrations/20261209120200_depolama.sql` | `cv-files` özel depolama alanı ve kuralları (yalnızca PDF, en fazla 5 MB, kişinin kendi klasörü) |
| `migrations/20261209120300_anon_yetkilerini_kapat.sql` | Giriş yapmamış ziyaretçinin işlemleri çağırma iznini kaldırır (bulut projesinin varsayılan izinleri için) |
| `seed.sql` | 9 örnek kurum ve 15 örnek ilan. `src/data/seed.ts`'ten üretilir (`npm run db:seed`); elle düzenlenmez |
| `tests/yetki.test.ts` | Yetki senaryoları Y1–Y20 (docs/06 bölüm 7.2) |

## İlk kurulum (Ömer, bir kez)

1. **Proje:** supabase.com'da yeni proje, bölge Frankfurt (eu-central-1). Veritabanı şifresini parola yöneticisine kaydet.
2. **Ekip:** Organization → Team bölümünden Kerem ve Murat'ı "Developer" rolüyle davet et.
3. **Giriş ayarları:** Authentication → Sign In / Providers → Email:
   - "Confirm email" **kapalı** (ortak geliştirme ve sunum için; V-07). Açık kalırsa her kayıttan sonra e-posta doğrulaması gerekir ve testler giriş yapamaz.
   - Minimum şifre uzunluğu 8.
4. **Adresler:** Authentication → URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/**` (dağıtım adresi v0.9'da eklenir)
5. **Şema:** SQL Editor'da sırasıyla dört migration dosyasının tamamını yapıştırıp çalıştır, ardından `seed.sql`'i çalıştır. Supabase CLI kullanılıyorsa aynı dosyalar proje bağlandıktan sonra veritabanına gönderilebilir.
6. **Kontrol:** Table Editor'da 14 tablonun hepsinde "RLS enabled" yazmalı; `companies` 9, `jobs` 15 satır; Storage'da `cv-files` alanı "Private".
7. **Anahtarlar:** Project Settings → API Keys bölümündeki **Project URL** ve **Publishable key** değerlerini `.env.example`'ı `.env.local` olarak kopyalayıp doldur. Gizli (secret / service_role) anahtar bu uygulamada **hiçbir yerde** kullanılmaz.

## Her geliştiricinin bilgisayarında

1. `.env.local` dosyasını Ömer'den al (GitHub'a gönderilmez).
2. Bağımlılıkları kur, uygulamayı geliştirme modunda başlat; `http://localhost:3000` adresinde kayıt olup dene.
3. Test hesaplarında yalnızca `@example.com` adresleri kullan (K-25).

## Şema değişince

1. Ömer yeni migration dosyasını ekler (ad tarih-saat damgasıyla başlar; eski dosyalar düzenlenmez).
2. Ortak projede çalıştırır, yetki testlerini çalıştırır (`npm run test:yetki`).
3. Tipleri yeniden üretir: Supabase CLI'nin tip üretme komutu `src/lib/database.types.ts` dosyasını yazar.
4. Hepsi aynı PR'da `main`'e girer; ekip `main`'i çeker.

## Bilmeniz gerekenler

- **RLS izin vermezse hata yok, boş sonuç var.** Bir sorgu beklenmedik şekilde boş dönüyorsa önce politikaya bak.
- **Birden çok tabloyu değiştiren işler** (plan seçme, eşleştirme hakkı, CV sürümü, başvuru) yalnızca yukarıdaki işlemlerle yapılır; bu tablolara doğrudan yazma izni yoktur.
- **CV sürümü ve kredi defteri değişmez.** Güncelleme ve silme tetikleyiciyle reddedilir.
- **İşveren notu** ayrı tabloda (`application_notes`) durur; adaya hiçbir yoldan dönmez.
- Ücretsiz Supabase projesi bir hafta kullanılmazsa duraklar; sunumdan önce panelden kontrol et (B-05).
