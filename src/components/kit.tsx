// Ortak sayfa parçaları. Aday ve işveren panelleri aynı görünsün diye bu parçalarla kurulur.
// Görsel kurallar: docs/TASARIM.md
import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { CountUp } from "./motion";

/** Etkileşimli kartlarda kullanılacak hover sınıfı */
export const hoverKart =
  "transition duration-200 ease-out hover:-translate-y-0.5 hover:border-petrol/40 hover:shadow-[0_10px_30px_-18px_rgba(19,35,46,.45)]";

/** Her sayfanın üstü: başlık, kısa açıklama, sağda eylemler */
export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end gap-4">
      <div className="min-w-0 flex-1">
        {eyebrow && <p className="font-mono text-[11px] uppercase tracking-wider text-soluk">{eyebrow}</p>}
        <h1 className="font-display text-[28px] font-bold leading-tight tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[15px] text-soluk">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Pano istatistik kartı */
export function StatCard({ icon: Icon, label, value, suffix, hint, progress }: { icon: LucideIcon; label: string; value: number; suffix?: string; hint?: string; progress?: number }) {
  return (
    <div className={`rounded-xl border border-cizgi bg-yuzey p-5 ${hoverKart}`}>
      <div className="flex items-center gap-2 text-sm text-soluk">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-kagit text-petrol">
          <Icon size={16} aria-hidden />
        </span>
        {label}
      </div>
      <p className="mt-3 font-display text-3xl font-bold">
        <CountUp value={value} suffix={suffix} />
      </p>
      {progress !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-kagit" aria-hidden>
          <div className="h-full rounded-full bg-petrol transition-[width] duration-700 ease-out" style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
        </div>
      )}
      {hint && <p className="mt-1.5 text-xs text-soluk">{hint}</p>}
    </div>
  );
}

/** Başlıklı bölüm kartı */
export function SectionCard({ title, action, children, className = "" }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-cizgi bg-yuzey ${className}`}>
      <div className="flex items-center gap-3 border-b border-cizgi px-5 py-3.5">
        <h2 className="font-display text-base font-bold">{title}</h2>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

/** Boş durum: ne olduğunu ve ne yapılacağını söyler */
export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-cizgi bg-yuzey px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-kagit text-petrol">
        <Icon size={22} aria-hidden />
      </span>
      <p className="mt-3 font-display text-lg font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-soluk">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const AVATAR_TONES = ["bg-[#e5eef1] text-petrol", "bg-[#e6f2ec] text-uyum", "bg-[#f8ebe3] text-eksik", "bg-[#fff6c7] text-murekkep", "bg-[#ece8f6] text-[#4b3f8c]"];
/** Ad veya şirketten baş harf avatarı; aynı isim hep aynı rengi alır */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toLocaleUpperCase("tr-TR")).join("");
  const tone = AVATAR_TONES[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AVATAR_TONES.length];
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-semibold ${tone}`} style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden>
      {initials}
    </span>
  );
}

/** Yükleniyor iskeleti */
export function Skeleton({ className = "" }: ComponentProps<"div">) {
  return <div className={`animate-pulse rounded-md bg-cizgi/60 ${className}`} />;
}

/** Panel yan menüsü öğesi; aday ve işveren düzenleri bunu kullanır */
export function SideLink({ icon: Icon, label, active, badge }: { icon: LucideIcon; label: string; active: boolean; badge?: ReactNode }) {
  return (
    <span
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active ? "bg-petrol text-white" : "text-soluk hover:bg-kagit hover:text-murekkep"
      }`}
    >
      <Icon size={18} aria-hidden />
      {label}
      {badge && <span className="ml-auto">{badge}</span>}
    </span>
  );
}
