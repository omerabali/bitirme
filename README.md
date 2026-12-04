# ProofCV

Staj ve ilk iş arayanlar için iki taraflı CV ve ilan platformu. Aday CV'sini hazırlar, analiz ve iyileştirme alır, ona uyan ilanları görür, ilana özel CV sürümü hazırlar ve başvurularını takip eder. İşveren ücretsiz ilan yayımlar ve başvuruları kendi panelinden yönetir. İlk pazar Türkiye, arayüz Türkçe, her meslek için çalışır (demo örneği: Ankara ebelik stajı).

> Şu anki sürüm **7 Aralık 2026 ön prototipidir**. Veriler tarayıcıda (localStorage) tutulur; gerçek veritabanı, OpenAI, ödeme ve dış ilan kaynağı bağlı değildir. Ekrandaki tüm kişi, kurum ve ilanlar örnektir.

## Çalıştırma

Gereken: Node.js 22 veya üstü.

```bash
npm install
npm run dev        # http://localhost:3000
```

Sunumda daha hızlı ve kararlı açılış için:

```bash
npm run build
npm start          # http://localhost:3000
```

Diğer komutlar: `npm test` (ortak mantık testleri), `npm run lint`.

## Sunum akışı (7 Aralık)

1. Sunumdan önce tarayıcıda F12 → Application → Local Storage → `proofcv-demo-v1` kaydını silip sayfayı yenile. Gizli pencere de aynı işi görür.
2. Aynı tarayıcıda iki sekme aç: biri aday (`/`), biri işveren (`/isveren`). Veriler sekmeler arasında anında paylaşılır.
3. Aday: **Başla → Devam et → Ebe, Ankara, Staj → Ücretsiz devam et → Eşleştirmeyi çalıştır**.
4. İşveren: **Yeni ilan → Örnek ilanı doldur → Önizle → Yayımla**.
5. Aday: "1 yeni ilan tercihlerine uyuyor" uyarısı → **Eşleştirmeyi yenile** → Ankara ebelik stajı gerekçesiyle ilk sırada → **Kaydet**.
6. İlanı aç → **Başvuru hazırla** örnek akışı (Ask AI → Fix AI → Kabul et). Plan kartında kalan hak görünür. Sayfayı yenile, kayıt durur.

## Kim nereye yazar

| Kişi | Klasörler |
|---|---|
| Kişi 1 — Ömer | `src/app/page.tsx`, `giris`, `kayit`, `baslangic`, `plan`, `src/features/genel/`, `src/mocks/genel.ts` + ortak dosyalar |
| Kişi 2 — Aday paneli | `src/app/aday/`, `src/features/aday/`, `src/mocks/aday.ts` |
| Kişi 3 — İşveren paneli | `src/app/isveren/`, `src/features/isveren/`, `src/mocks/isveren.ts` |

**Ortak dosyalar** (yalnızca Ömer değiştirir): `src/lib/` (tipler, veri deposu, işlemler, eşleştirme), `src/data/seed.ts` (ilanlar, şirketler, örnek CV), `src/components/` (ortak arayüz), `src/app/globals.css`, `src/app/layout.tsx`, `package.json`.

Plan ve takvim: [docs/PLAN.md](docs/PLAN.md) · Herkesin yapay zekâ promptu: [docs/promptlar/](docs/promptlar/) · Çalışma kuralları: [CONTRIBUTING.md](CONTRIBUTING.md)

## Sonraki adımlar

Supabase (PostgreSQL, Auth, pgvector), CV yükleme ve parçalama, Ask AI ve Fix AI (OpenAI), ilana özel belge ve PDF, plan ve ödeme deneme ortamı. Aylık sıra proje ana dokümanında.
