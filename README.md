# ProofCV

Staj ve ilk iş arayanlar için iki taraflı CV ve ilan platformu. Aday CV'sini hazırlar, analiz ve iyileştirme alır, ona uyan ilanları görür, ilana özel CV sürümü hazırlar ve başvurularını takip eder. İşveren ücretsiz ilan yayımlar ve başvuruları kendi panelinden yönetir. İlk pazar Türkiye, arayüz Türkçe, her meslek için çalışır (demo örneği: Ankara ebelik stajı).

> Şu anki kod **v0.2 (25 Aralık) gerçek veri sürümüdür**: gerçek hesaplar, Supabase PostgreSQL, satır düzeyinde güvenlik, kalıcı CV sürümleri, platform içi başvuru ve işveren paneli. CV analizi, Ask/Fix AI ve ödeme bu sürümde “Örnek” rozetiyle kalır. Örnek kurum ve ilanların adı “(örnek)” etiketlidir.

## Çalıştırma

Gereken: Node.js 22.18 veya üstü ve ortak Supabase projesinin bağlantı bilgileri.

1. Kurulum adımları: [supabase/README.md](supabase/README.md). Proje bir kez kurulur; anahtarları Ömer paylaşır.
2. `.env.example` dosyasını `.env.local` olarak kopyala ve iki değeri doldur (proje adresi ve publishable anahtar).
3. Bağımlılıkları kur ve geliştirme modunda başlat; uygulama `http://localhost:3000` adresinde açılır. Sunumda üretim derlemesi kullanılır.

Komutlar (package.json): `dev`, `build`, `start`, `lint`, `test` (birim testleri), `test:yetki` (Y1–Y20 yetki senaryoları, Supabase projesine karşı), `test:e2e` (U1–U12 tarayıcı senaryosu; uygulama açıkken), `db:seed` (seed.sql'i yeniden üretir).

## Sunum akışı (25 Aralık)

Üç ayrı tarayıcı profili: İşveren, Aday 1, Aday 2. Ayrıntılı senaryo: [docs/04 · 8.1](docs/04-surum-25-aralik.md).

1. İşveren: kayıt → kurum profili → **Yeni ilan → Örnek ilanı doldur → Yayımla**.
2. Aday 1: kayıt → kısa sorular (Ebe, Ankara, Staj) → Ücretsiz plan → **Eşleştirmeyi çalıştır** (hak 3 → 2).
3. Aday 1: **CV Stüdyosu → CV oluştur → Kaydet** (sürüm 1) → PDF yükle.
4. Aday 1: ilanı aç → **Başvur → sürüm 1**.
5. İşveren: Başvurular → aday → gönderilen sürüm 1 → **Mülakat** + tarih + not.
6. Aday 1: Başvurularım’da “Mülakat”; CV’yi düzenle → sürüm 2; işveren hâlâ sürüm 1’i görür.
7. Aday 2: giriş → Aday 1’in hiçbir verisi görünmez.

## Kim nereye yazar

| Kişi | Klasörler |
|---|---|
| Kişi 1 — Ömer | `src/app/page.tsx`, `giris`, `kayit`, `baslangic`, `plan`, `src/features/genel/`, `src/mocks/genel.ts` + ortak dosyalar |
| Kişi 2 — Aday paneli | `src/app/aday/`, `src/features/aday/`, `src/mocks/aday.ts` |
| Kişi 3 — İşveren paneli | `src/app/isveren/`, `src/features/isveren/`, `src/mocks/isveren.ts` |

**Ortak dosyalar** (yalnızca Ömer değiştirir): `supabase/` (migration, RLS, seed), `src/lib/` (tipler, dönüştürücüler, oturum, ortak sunucu işlemleri, eşleştirme), `src/proxy.ts`, `src/data/seed.ts`, `src/components/` (ortak arayüz), `src/app/globals.css`, `src/app/layout.tsx`, `package.json`.

Panel klasörlerinde veri iki dosyadan geçer: `veri.ts` (okuma, yalnızca sunucuda) ve `sunucu.ts` (yazma, sunucu işlemleri).

Proje belgeleri: [docs/00-baslangic.md](docs/00-baslangic.md) (buradan başlayın) · 7 Aralık planı: [docs/PLAN.md](docs/PLAN.md) · Herkesin yapay zekâ promptu: [docs/promptlar/](docs/promptlar/) · Çalışma kuralları: [CONTRIBUTING.md](CONTRIBUTING.md)

## Sonraki adımlar

v0.3 PDF’ten CV okuma (Python servisi), v0.4 CV analizi ve Ask/Fix AI, v0.5 anlamsal eşleştirme ve ilana özel belge, v0.9 ödeme ve yayın. Ayrıntı: [docs/05](docs/05-yol-haritasi-mayis-2027.md).
