# Çalışma kuralları

## Dal ve PR

- `main` her zaman çalışır durumdadır. Doğrudan `main`'e commit atılmaz.
- Her iş bir GitHub issue'su ile başlar. Dal adı: `ozellik/<kisa-ad>`, `duzeltme/<kisa-ad>` veya `dokuman/<kisa-ad>`.
- PR açmadan önce: `npm run lint`, `npm test`, `npm run build` hatasız geçmeli.
- Her PR'ı en az bir ekip arkadaşı inceler ve onaylar. PR açıklamasında: ne değişti, nasıl denendi, ekran görüntüsü (arayüz değiştiyse).
- Ortak dosyalar (`src/lib/types.ts`, `src/lib/actions.ts`, `src/lib/store.ts`, `src/data/seed.ts`, `src/components/ui.tsx`) değişirse PR başlığına `[ortak]` ekleyin.

## Kod

- Ekranlar veriyi yalnızca `useDemo()` ile okur ve `update(s => islem(s, ...))` ile değiştirir. Ekran içinde localStorage'a doğrudan yazılmaz; böylece Supabase'e geçişte ekranlar değişmez.
- Yeni bir durum işlemi gerekiyorsa `src/lib/actions.ts`'e saf fonksiyon olarak ekleyin ve `actions.test.ts`'e testini yazın.
- Renk ve yazı tipi `globals.css`'teki token'lardan gelir (`bg-petrol`, `text-soluk`, `font-display` …). Yeni renk eklemeden önce konuşun.
- Arayüz metinleri Türkçe, sade ve eylem bildirir: "Yayımla", "Kaydet", "Ücretsiz devam et". Bir eylemin adı akış boyunca aynı kalır.

## Gizli bilgiler

- `.env.local` commit edilmez. Örnek değişkenler `.env.example` dosyasındadır.
- API anahtarı, şifre veya gerçek kişisel veri koda, issue'ya veya PR'a yazılmaz. Demo verisi `(örnek)` etiketli kalır.
