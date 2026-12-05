# ProofCV — yapay zekâ ajanları için proje notu

Bu dosya Claude Code ve benzeri ajanların projeyi her oturumda baştan öğrenmesine gerek kalmasın diye var. Önce bunu, sonra aşağıdaki belgeleri oku.

## Proje
Staj ve ilk iş arayanlar için Türkçe, iki taraflı CV ve ilan platformu (Kırklareli Üniversitesi bitirme projesi, 3 kişi). Aday CV’sini hazırlar, analiz alır, ona uyan ilanları gerekçesiyle görür, ilana özel CV sürümü hazırlar, başvurularını takip eder. İşveren ücretsiz ilan yayımlar. Ürün referansı JobStep.io’nun aday akışı; ad, tasarım ve metinler bize ait. Her meslek için çalışır (demo örneği: Ankara’da ebelik stajı).

## Okunacaklar
- `docs/PLAN.md` — 3 aşama (7 Aralık prototip, 25 Aralık veritabanı, ikinci dönem yapay zekâ) ve iş bölümü
- `docs/TASARIM.md` — görsel kurallar, hazır bileşenler, animasyon kuralları
- `CONTRIBUTING.md` — dal, PR ve kod kuralları
- `docs/promptlar/` — kişi başı görev tanımları
- `.claude/skills/` — proje skill’leri (frontend-design, webapp-testing, theme-factory); ne zaman kullanılacağı `.claude/skills/README.md`’de

## Teknik
- Next.js 16 App Router + TypeScript + Tailwind CSS v4. Bu Next.js sürümü eğitim verinden yeni olabilir; şüphede `node_modules/next/dist/docs/` belgelerine bak (bkz. `AGENTS.md`).
- `useParams` kullanan sayfa: `page.tsx` Suspense sarmalayıcısı, içerik `Client.tsx`.
- Veri şimdilik tarayıcıda: `useDemo()` ile oku, `update(s => islem(s, ...))` ile değiştir; işlemler `src/lib/actions.ts`, testleri `actions.test.ts`.
- Animasyon `motion/react`, ikon `lucide-react`. Ortak parçalar: `src/components/ui.tsx`, `kit.tsx`, `motion.tsx`.

## Sahiplik
- Kişi 1 (Ömer, `omerabali`): açılış, giriş/kayıt, kısa sorular, plan (`src/app/page.tsx`, `giris`, `kayit`, `baslangic`, `plan`, `src/features/genel/`, `src/mocks/genel.ts`) ve ortak dosyalar.
- Kişi 2 (Kerem, `yldz1kerem`): `src/app/aday/`, `src/features/aday/`, `src/mocks/aday.ts`.
- Kişi 3 (Murat, `murataydogan`): `src/app/isveren/`, `src/features/isveren/`, `src/mocks/isveren.ts`.
- Ortak (yalnızca Ömer): `src/lib/`, `src/data/seed.ts`, `src/components/`, `src/app/globals.css`, `src/app/layout.tsx`, `package.json`.

## Kurallar
- Kendi alanın dışına yazma; `main`’de çalışma.
- Bitince `npm run lint`, `npm test`, `npm run build` hatasız olmalı.
- Kişi ve kurum adları uydurma ve “(örnek)” etiketli; sahte kullanıcı yorumu, puan veya istatistik yazma.
- Yapay zekâ özelliklerinde temel kural: adayın beyan etmediği bilgi CV’ye eklenmez.
