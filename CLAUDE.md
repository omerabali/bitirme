# ProofCV — yapay zekâ ajanları için proje notu

Bu dosya Claude Code ve benzeri ajanların projeyi her oturumda baştan öğrenmesine gerek kalmasın diye var. Önce bunu, sonra aşağıdaki belgeleri oku.

## Proje
Staj ve ilk iş arayanlar için Türkçe, iki taraflı CV ve ilan platformu (Kırklareli Üniversitesi bitirme projesi, 3 kişi). Aday CV’sini hazırlar, analiz alır, ona uyan ilanları gerekçesiyle görür, ilana özel CV sürümü hazırlar, başvurularını takip eder. İşveren ücretsiz ilan yayımlar. Ürün referansı JobStep.io’nun aday akışı; ad, tasarım ve metinler bize ait. Her meslek için çalışır; örnek veri 24 sektörde 43 ilan içerir (`src/data/seed.ts` → `supabase/seed.sql`, uçtan uca test örneği: Ankara’da ebelik stajı). Arayüz metinleri tek bir mesleği öne çıkarmaz.

## Okunacaklar
- **Önce `docs/00-baslangic.md`** — proje rehberi, okuma sırası, görev bulma ve koordinasyon. Güncel durum, akışlar, teknik tasarım, sürüm planları ve karar kaydı `docs/01`–`docs/07` dosyalarında; çelişkide bunlar geçerlidir.
- `docs/PLAN.md` — 7 Aralık hazırlığının planı (tarihî kayıt; güncel plan `docs/04` ve `docs/05`)
- `PRODUCT.md` ve `DESIGN.md` — ürün bağlamı ve sabit görsel kimlik; tasarım işinden önce oku
- `docs/TASARIM.md` — görsel kurallar, hazır bileşenler, animasyon kuralları
- `CONTRIBUTING.md` — dal, PR ve kod kuralları
- `docs/promptlar/` — kişi başı görev tanımları
- `.claude/skills/` — proje skill’leri: impeccable, taste-skill, Emil Kowalski’nin hareket skill’leri, frontend-design, theme-factory, webapp-testing; ne zaman kullanılacağı `.claude/skills/README.md`’de

## Figma ile çalışma
- Tasarım dosyası: https://www.figma.com/design/KYuq5TpMUsQhKogWUdLrWG (“ProofCV · Ekran iyileştirmeleri”). Renkler `ProofCV renkler` değişken koleksiyonunda, `globals.css` ile aynı adlar.
- Akış: ekip Figma’da bir kareyi düzenler veya yorum bırakır → ajana “Figma’daki <kare adı> karesini uygula” denir → ajan Figma MCP ile kareyi okur (get_design_context / get_screenshot) ve aynı değişikliği koda geçirir. Kod değişince ilgili Figma karesi de güncellenir.
- Görsel kimlik sabittir (`DESIGN.md`); Figma’da kimliği değiştiren bir öneri ancak ekip açıkça onaylarsa koda geçer.

## Teknik
- Next.js 16 App Router + TypeScript + Tailwind CSS v4 + `cacheComponents`. Bu Next.js sürümü eğitim verinden yeni olabilir; şüphede `node_modules/next/dist/docs/` belgelerine bak (bkz. `AGENTS.md`). Ara katman dosyası `src/proxy.ts`.
- **Veri Supabase’te (v0.2).** Şema, RLS ve işlemler `supabase/migrations/`; kurulum `supabase/README.md`. Tarayıcı içi depo (`useDemo`) kaldırıldı.
- Sayfa deseni: `page.tsx` senkron kalır ve `<Suspense>` içinde bir `async function Data()` çizer; `Data` oturumu (`src/lib/session.ts`: `requireCandidateReady`, `requireCompany`) ve veriyi (`serverDb()` + panelin `veri.ts`’i) okuyup istemci bileşenine props verir. `params`/`searchParams` yalnızca `Data` içinde beklenir.
- Yazma: yalnızca sunucu işlemleri (`"use server"`): ortaklar `src/lib/server/`, panele özgüler `src/features/<panel>/sunucu.ts`. Sonuç biçimi `Result` (`src/lib/errors.ts`); veritabanı hata kodları orada Türkçeye çevrilir. Kullanıcı kimliği istemciden alınmaz.
- Hak harcayan veya tekrarı zararlı işlemler (eşleştirme, CV kaydı, başvuru, ilan oluşturma) tarayıcıda üretilen **istek kimliği** taşır; yeniden deneme aynı kimliği kullanır.
- Satırlar ekrana `src/lib/mappers.ts` dönüştürücüleriyle çevrilir; ekran tipleri `src/lib/types.ts`, veritabanı tipleri `src/lib/database.types.ts` (üretilir, elle düzenlenmez).
- Gizli/servis anahtarı hiçbir yerde kullanılmaz; yalnızca publishable anahtar.
- Animasyon `motion/react`, ikon `lucide-react`. Ortak parçalar: `src/components/ui.tsx` (Button, Field+error, Notice…), `kit.tsx`, `motion.tsx`, `CvPreview.tsx`.
- Testler: `npm test` (birim), `npm run test:yetki` (RLS senaryoları), `npm run test:e2e` (Playwright, U1–U12).

## Sahiplik
- Kişi 1 (Ömer, `omerabali`): açılış, giriş/kayıt, kısa sorular, plan (`src/app/page.tsx`, `giris`, `kayit`, `baslangic`, `plan`, `src/features/genel/`, `src/mocks/genel.ts`) ve ortak dosyalar.
- Kişi 2 (Kerem, `yldz1kerem`): `src/app/aday/`, `src/features/aday/`, `src/mocks/aday.ts`.
- Kişi 3 (Murat, `murataydogan`): `src/app/isveren/`, `src/features/isveren/`, `src/mocks/isveren.ts`.
- Ortak (yalnızca Ömer): `supabase/`, `src/lib/`, `src/proxy.ts`, `src/data/seed.ts`, `src/components/`, `src/app/globals.css`, `src/app/layout.tsx`, `package.json`.

## Kurallar
- Kendi alanın dışına yazma; `main`’de çalışma.
- Bitince `npm run lint`, `npm test`, `npm run build` hatasız olmalı.
- Kişi ve kurum adları uydurma ve “(örnek)” etiketli; sahte kullanıcı yorumu, puan veya istatistik yazma.
- Yapay zekâ özelliklerinde temel kural: adayın beyan etmediği bilgi CV’ye eklenmez.
