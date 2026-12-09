# Proje skill'leri

Claude Code bu klasördeki skill'leri otomatik tanır. Cursor veya başka bir ajan kullanıyorsan ilgili `SKILL.md` dosyasını oku ve talimatlarına uy.
Proje kuralları her zaman önce gelir: `DESIGN.md`, `PRODUCT.md`, `docs/TASARIM.md` ve `CLAUDE.md`.

## Tasarım

| Skill | Ne zaman | Kaynak · lisans |
|---|---|---|
| `impeccable` | Ekran tasarlarken, yenilerken, eleştirirken veya son rötuşta (`/impeccable polish`, `critique`, `audit`, `layout`, `typeset`…). Önce `PRODUCT.md` ve `DESIGN.md`'yi okur. | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) · Apache-2.0 |
| `taste-skill` (adı `design-taste-frontend`) | Açılış ve tanıtım sayfaları (Persuade). ProofCV için tür "software": gerçek ürün arayüzü, bölüm başına tek fikir. | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) · MIT |
| `frontend-design` | Yeni ekranda yön ararken | [anthropics/skills](https://github.com/anthropics/skills) · Apache-2.0 |
| `theme-factory` | Renk ve yazı tipi teması denemeleri | anthropics/skills · Apache-2.0 |

`impeccable` alt ajanları (`.claude/agents/impeccable-*.md`) aynı paketten gelir; son inceleme, hareket incelemesi ve belge güncellemesi için çağrılır.

## Hareket ve etkileşim (Emil Kowalski)

Kaynak: [emilkowalski/skills](https://github.com/emilkowalski/skills) · MIT (her klasörde LICENSE).

| Skill | Ne zaman |
|---|---|
| `emil-design-eng` | Genel arayüz mühendisliği ve hareket ilkeleri; diğerlerinin temeli |
| `animate`, `choreograph`, `animation-vocabulary` | Yeni bir hareket anı tasarlarken |
| `improve-animations`, `review-animations`, `remove-animations` | Var olan animasyonu iyileştirirken, incelerken veya azaltırken |
| `animation-performance`, `fix-layout-shift` | Takılma, yeniden çizim, düzen kayması |
| `find-animation-opportunities` | Bir ekranda hareketin gerçekten işe yarayacağı yeri bulmak |
| `gestures`, `interrupt-ui`, `break-ui` | Sürükleme, kesilebilir geçişler, kenar durumları |
| `apple-design`, `learn-taste`, `ask-emil`, `ask-sonner`, `pick-ui-library`, `prototype` | Referans ve danışma |

## Test

| Skill | Ne zaman |
|---|---|
| `webapp-testing` | Ekranları Playwright ile açıp test ederken, ekran görüntüsü alırken |

## Notlar

- `impeccable` başlatıcısı (`scripts/impeccable`) ilk çalıştırmada bir ikili dosya indirir. Kendi makinende çalıştırmak istersen önce kaynağı incele; ajan bunu sormadan çalıştırmaz. Tasarım kancaları (hooks) kapalıdır.
- ProofCV'nin görsel kimliği sabittir (`DESIGN.md`): skill'ler yeni bir görünüm kurmak için değil, bu kimlik içinde iyileştirme için kullanılır.
