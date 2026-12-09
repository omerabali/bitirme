// Ortak sayfa parçaları. Aday ve işveren panelleri aynı görünsün diye bu parçalarla kurulur.
// Görsel kurallar: DESIGN.md · docs/TASARIM.md
import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { CountUp, Isaret } from "./motion";

/** Etkileşimli kartlarda kullanılacak hover sınıfı: kenar kurşunlaşır, gölge yumuşak ve ofsetli */
export const hoverKart =
  "transition-[border-color,box-shadow] duration-200 ease-out hover:border-kursun-cizgi hover:shadow-[0_12px_28px_-20px_rgba(30,29,36,.45)]";

/** Her sayfanın üstü: başlık, kısa açıklama, sağda eylemler. Başlığın üstüne etiket konmaz. */
export function PageHeader({ title, description, actions, meta }: { title: string; description?: ReactNode; actions?: ReactNode; meta?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end gap-x-6 gap-y-4 border-b border-form-cizgi pb-5">
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-[30px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[36px]">{title}</h1>
        {meta && <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-soluk">{meta}</div>}
        {description && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-soluk">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Formun kimlik kutuları gibi: yan yana etiketli kutular, ortak çizgilerle. İstatistik kartı ızgarası yerine. */
export function FormKutulari({ items, className = "" }: { items: { label: string; value: number; suffix?: string; hint?: string; href?: string }[]; className?: string }) {
  return (
    <dl className={`grid grid-cols-2 overflow-hidden rounded-[10px] border border-form-cizgi bg-yuzey xl:grid-cols-4 ${className}`}>
      {items.map((it, i) => (
        <div
          key={it.label}
          className={`relative px-4 pb-4 pt-3 ${i % 2 === 1 ? "border-l border-form-cizgi" : ""} ${i >= 2 ? "border-t border-form-cizgi xl:border-t-0" : ""} ${i === 2 ? "xl:border-l" : ""}`}
        >
          <dt className="text-xs font-semibold text-form-murekkep">{it.label}</dt>
          <dd className="mt-1.5 font-display text-[34px] font-extrabold leading-none tracking-[-0.02em]">
            <CountUp value={it.value} suffix={it.suffix} />
          </dd>
          {it.hint && <dd className="mt-1.5 text-xs text-soluk">{it.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Başlıklı bölüm yaprağı */
export function SectionCard({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[10px] border border-cizgi bg-yuzey ${className}`}>
      <div className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border-b border-cizgi px-5 py-3">
        <h2 className="font-display text-[17px] font-bold tracking-[-0.01em]">{title}</h2>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

/** Boş durum: ne olduğunu ve ne yapılacağını söyler. Boş bir cevap dairesiyle açılır. */
export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-[10px] border border-dashed border-form-cizgi bg-yuzey px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-form text-form-murekkep">
        <Icon size={20} aria-hidden />
      </span>
      <p className="mt-4 font-display text-xl font-bold tracking-[-0.01em]">{title}</p>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-soluk">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const AVATAR_TONES = [
  "bg-form-acik text-form-murekkep",
  "bg-kursun-acik text-murekkep",
  "bg-uyum-acik text-uyum",
  "bg-eksik-acik text-eksik",
  "bg-murekkep text-white",
];
/** Ad veya şirketten baş harf avatarı; aynı isim hep aynı rengi alır */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toLocaleUpperCase("tr-TR")).join("");
  const tone = AVATAR_TONES[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVATAR_TONES.length];
  return (
    <span className={`grid shrink-0 place-items-center rounded-[8px] font-display font-bold ${tone}`} style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden>
      {initials}
    </span>
  );
}

/** Yükleniyor iskeleti */
export function Skeleton({ className = "" }: ComponentProps<"div">) {
  return <div className={`animate-pulse rounded-md bg-kursun-acik ${className}`} />;
}

/** Panel yan menüsü öğesi: önünde cevap dairesi; seçili sayfada daire kurşunla dolar */
export function SideLink({ icon: Icon, label, active, badge, koyu = false }: { icon: LucideIcon; label: string; active: boolean; badge?: ReactNode; koyu?: boolean }) {
  const cls = koyu
    ? active
      ? "bg-white font-semibold text-murekkep"
      : "font-medium text-white/75 hover:bg-white/10 hover:text-white"
    : active
      ? "bg-yuzey font-semibold text-murekkep shadow-[0_1px_2px_rgba(30,29,36,.08)]"
      : "font-medium text-murekkep/75 hover:bg-yuzey/60 hover:text-murekkep";
  return (
    <span className={`group flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors duration-150 ${cls}`}>
      <Isaret dolu={active} size={14} />
      <Icon size={17} aria-hidden className={active ? "text-murekkep" : koyu ? "text-white/60 group-hover:text-white" : "text-soluk group-hover:text-murekkep"} />
      {label}
      {badge && <span className="ml-auto">{badge}</span>}
    </span>
  );
}

/** Cevap sırası: aşamalar A, B, C… dairelerinde; o ana kadarki aşamalar dolu, şimdiki aşama vurgulu.
 *  Başvuru aşamaları ve sihirbaz adımları için. */
export function CevapSirasi({ steps, current, kapali = false, size = 22, className = "" }: { steps: string[]; current: number; kapali?: boolean; size?: number; className?: string }) {
  return (
    <ol className={`flex flex-wrap items-start gap-x-1 gap-y-2 ${className}`} aria-label="Aşamalar">
      {steps.map((s, i) => {
        const done = i <= current && !kapali;
        return (
          <li key={s} className="flex min-w-0 flex-col items-center gap-1" aria-current={i === current ? "step" : undefined}>
            <span className="relative grid place-items-center" style={{ width: size, height: size }}>
              <Isaret dolu={done} size={size} soluk={kapali} />
              <span
                aria-hidden
                className={`absolute text-[10px] font-bold ${done ? "text-white" : kapali ? "text-soluk" : "text-form-murekkep"}`}
              >
                {String.fromCharCode(65 + i)}
              </span>
            </span>
            <span className={`max-w-[6.5rem] text-center text-[11px] leading-tight ${i === current ? "font-semibold text-murekkep" : "text-soluk"}`}>
              {s}
              <span className="sr-only">{i < current ? " (geçildi)" : i === current ? " (şu an)" : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** İlanın şartları bir cevap kâğıdı gibi: CV’de kanıtı olan şartın dairesi dolu, bilgisi eksik olanınki boş */
export function SartListesi({ requirements }: { requirements: { text: string; state: "cv-de-var" | "bilgi-eksik"; evidence?: string }[] }) {
  if (!requirements.length) return null;
  const met = requirements.filter((r) => r.state === "cv-de-var").length;
  return (
    <div className="overflow-hidden rounded-md border border-form-cizgi" aria-label="Zorunlu şartların durumu">
      <div className="flex items-center justify-between gap-3 border-b border-form-cizgi bg-form-acik/60 px-3 py-1.5 text-xs font-semibold text-form-murekkep">
        <span>Zorunlu şartlar <span className="font-normal text-soluk">· dolu daire: CV’nde kanıtı var</span></span>
        <span className="tabular-nums">{met}/{requirements.length} CV’nde</span>
      </div>
      <ul className="divide-y divide-form-cizgi/70">
        {requirements.map(({ text, state, evidence }, index) => {
          const ok = state === "cv-de-var";
          return (
            <li key={index} className="flex items-start gap-3 px-3 py-2 text-sm">
              <span className="w-4 shrink-0 pt-px text-right text-xs font-semibold tabular-nums text-form-murekkep">{index + 1}</span>
              <Isaret dolu={ok} size={16} delay={0.08 * index} className="mt-0.5" />
              <span className="min-w-0 flex-1">
                <span className="sr-only">{ok ? "CV’de var: " : "Bilgi eksik: "}</span>
                <span className="font-medium">{text}</span>
                {ok && evidence && <span className="mt-0.5 block break-words text-xs text-soluk">CV’nde: <span className="isaret text-murekkep">{evidence}</span></span>}

              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

