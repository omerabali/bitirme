// Ortak arayüz parçaları. Yeni bileşen eklemeden önce buraya bakın; renk ve yazı tipini globals.css’teki token’lardan alın.
// Görsel dil: DESIGN.md ("Optik form").
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "birincil" | "ikincil" | "sade";
const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 motion-reduce:active:scale-100";
const variants: Record<Variant, string> = {
  birincil: "bg-kursun text-white hover:bg-kursun-koyu",
  ikincil: "bg-yuzey text-murekkep border border-kursun-cizgi hover:border-murekkep",
  sade: "text-murekkep underline decoration-form/60 underline-offset-4 hover:decoration-form px-0 active:scale-100",
};

export function Button({ variant = "birincil", className = "", ...p }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...p} />;
}

export function ButtonLink({ variant = "birincil", className = "", ...p }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...p} />;
}

/** Beyaz kâğıt yaprağı */
export function Card({ className = "", ...p }: ComponentProps<"section">) {
  return <section className={`rounded-[10px] border border-cizgi bg-yuzey p-5 ${className}`} {...p} />;
}

type Tone = "notr" | "uyum" | "eksik" | "kursun" | "isaret" | "form" | "hata";
const tones: Record<Tone, string> = {
  notr: "bg-kagit text-soluk border-cizgi",
  uyum: "bg-uyum-acik text-uyum border-uyum-cizgi",
  eksik: "bg-eksik-acik text-eksik border-eksik-cizgi",
  kursun: "bg-kursun text-white border-kursun",
  isaret: "bg-isaret-acik text-form-murekkep border-isaret-cizgi",
  form: "bg-form-acik text-form-murekkep border-form-cizgi",
  hata: "bg-hata-acik text-hata border-hata-cizgi",
};
export function Badge({ tone = "notr", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-[5px] border px-1.5 py-0.5 text-xs font-semibold leading-tight ${tones[tone]}`}>{children}</span>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-xs font-medium text-hata">{error}</span>
      ) : (
        hint && <span className="mt-1.5 block text-xs text-soluk">{hint}</span>
      )}
    </label>
  );
}

/** Bilgi, uyarı ve hata kutusu. Hata metni ne olduğunu ve ne yapılacağını söyler; özür dilemez. */
export function Notice({ tone = "bilgi", children, className = "" }: { tone?: "bilgi" | "uyari" | "hata" | "basari"; children: ReactNode; className?: string }) {
  const cls = {
    bilgi: "border-kursun-cizgi bg-yuzey text-murekkep",
    uyari: "border-eksik-cizgi bg-eksik-acik text-eksik",
    hata: "border-hata-cizgi bg-hata-acik text-hata",
    basari: "border-uyum-cizgi bg-uyum-acik text-uyum",
  }[tone];
  return (
    <div role={tone === "hata" ? "alert" : "status"} className={`rounded-md border px-3.5 py-2.5 text-sm font-medium ${cls} ${className}`}>
      {children}
    </div>
  );
}

export const inputCls =
  "w-full rounded-md border border-kursun-cizgi bg-yuzey px-3 py-2.5 text-sm transition-[border-color,box-shadow] duration-150 hover:border-soluk focus:border-murekkep focus:shadow-[0_0_0_3px_var(--color-form-acik)] focus:outline-none aria-[invalid=true]:border-hata";

/** Seçim çipi: cevap kâğıdındaki daire gibi; seçilince kurşunla dolar */
export function Chip({ on, children, className = "", ...p }: ComponentProps<"button"> & { on: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`inline-flex items-center gap-2 rounded-full border py-1.5 pl-2 pr-3.5 text-sm font-medium transition-colors duration-150 ${
        on ? "border-kursun bg-kursun text-white" : "border-kursun-cizgi bg-yuzey hover:border-murekkep"
      } ${className}`}
      {...p}
    >
      <span aria-hidden className={`h-3.5 w-3.5 shrink-0 rounded-full border-[1.5px] transition-colors ${on ? "border-white bg-white" : "border-form bg-transparent"}`} />
      {children}
    </button>
  );
}

export function Logo({ className = "", tone = "koyu" }: { className?: string; tone?: "koyu" | "acik" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-display text-[21px] font-extrabold tracking-[-0.02em] ${tone === "acik" ? "text-white" : "text-murekkep"} ${className}`}>
      <span aria-hidden className={`relative h-[15px] w-[22px] rounded-[50%] ${tone === "acik" ? "bg-white" : "bg-murekkep"}`}>
        <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full border-[1.5px] border-form bg-transparent" />
      </span>
      <span>Proof<span className="text-form">CV</span></span>
    </span>
  );
}

/** Küçük form etiketi (kutu başlığı, adım sayacı). Başlığın üstüne koyulmaz. */
export function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`text-xs font-semibold text-form-murekkep ${className}`}>{children}</span>;
}
