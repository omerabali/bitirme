# Çalışma kuralları

## Dal ve PR

- `main` her zaman çalışır durumdadır. Doğrudan `main`'e commit atılmaz.
- Her iş bir GitHub issue'su ile başlar. Dal adı: `ozellik/<kisa-ad>`, `duzeltme/<kisa-ad>` veya `dokuman/<kisa-ad>`.
- PR açmadan önce: `npm run lint`, `npm test`, `npm run build` hatasız geçmeli; veri akışına dokunduysan `npm run test:e2e` de.
- Her PR'ı en az bir ekip arkadaşı inceler ve onaylar. PR açıklamasında: ne değişti, nasıl denendi, ekran görüntüsü (arayüz değiştiyse).
- Ortak dosyalar (`supabase/`, `src/lib/`, `src/proxy.ts`, `src/data/seed.ts`, `src/components/`) değişirse PR başlığına `[ortak]` ekleyin. Şema değişikliği gerekiyorsa GitHub’da “şema-talebi” etiketiyle kayıt açın; migration’ı Ömer yazar.

## Kod

- Veri okuma sunucuda: sayfa `<Suspense>` içinde `Data` bileşeni çizer; `Data` panelin `veri.ts` dosyasındaki fonksiyonlarla okur ve istemci bileşenine props verir.
- Veri yazma yalnızca sunucu işlemleriyle: panelin `sunucu.ts` dosyası (`"use server"`), dönüş biçimi `Result` (`src/lib/errors.ts`). Kullanıcı kimliği istemciden alınmaz; oturumdan okunur.
- Birden çok tabloyu değiştiren işler veritabanı işlemleriyle yapılır (`save_cv_version`, `apply_to_job`, `record_match_run`, `choose_plan`). Hak harcayan veya tekrarı zararlı işlemler tarayıcıda üretilen istek kimliği taşır.
- Saf iş kuralları (`src/lib/match.ts`, `src/lib/cv.ts`) için birim testi yazın. Bir sorgu beklenmedik şekilde boş dönüyorsa önce RLS politikasına bakın (`supabase/migrations/`).
- Renk ve yazı tipi `globals.css`'teki token'lardan gelir (`bg-petrol`, `text-soluk`, `font-display` …). Yeni renk eklemeden önce konuşun.
- Arayüz metinleri Türkçe, sade ve eylem bildirir: "Yayımla", "Kaydet", "Ücretsiz devam et". Bir eylemin adı akış boyunca aynı kalır.

## Gizli bilgiler

- `.env.local` commit edilmez. Örnek değişkenler `.env.example` dosyasındadır.
- API anahtarı, şifre veya gerçek kişisel veri koda, issue'ya veya PR'a yazılmaz. Demo verisi `(örnek)` etiketli kalır.
