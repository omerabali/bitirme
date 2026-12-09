// Ortak arayüz parçaları. Yeni bileşen eklemeden önce buraya bakın; renk ve yazı tipini globals.css’teki token’lardan alın.
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "birincil" | "ikincil" | "sade";
const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const variants: Record<Variant, string> = {
  birincil: "bg-petrol text-white hover:bg-petrol-koyu",
  ikincil: "bg-yuzey text-murekkep border border-cizgi hover:border-petrol",
  sade: "text-petrol hover:underline underline-offset-4 px-0",
};

export function Button({ variant = "birincil", className = "", ...p }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...p} />;
}

export function ButtonLink({ variant = "birincil", className = "", ...p }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...p} />;
}

export function Card({ className = "", ...p }: ComponentProps<"section">) {
  return <section className={`rounded-xl border border-cizgi bg-yuzey p-5 ${className}`} {...p} />;
}

type Tone = "notr" | "uyum" | "eksik" | "petrol" | "fosfor";
const tones: Record<Tone, string> = {
  notr: "bg-kagit text-soluk border-cizgi",
  uyum: "bg-uyum-acik text-uyum border-uyum-cizgi",
  eksik: "bg-eksik-acik text-eksik border-eksik-cizgi",
  petrol: "bg-petrol-acik text-petrol border-petrol-cizgi",
  fosfor: "bg-fosfor text-murekkep border-fosfor-cizgi",
};
export function Badge({ tone = "notr", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1 block text-xs font-medium text-eksik">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs text-soluk">{hint}</span>
      )}
    </label>
  );
}

/** Bilgi, uyarı ve hata kutusu. Hata metni ne olduğunu ve ne yapılacağını söyler; özür dilemez. */
export function Notice({ tone = "bilgi", children, className = "" }: { tone?: "bilgi" | "uyari" | "hata" | "basari"; children: ReactNode; className?: string }) {
  const cls = {
    bilgi: "border-petrol-cizgi bg-petrol-acik text-petrol",
    uyari: "border-fosfor-cizgi bg-fosfor-acik text-murekkep",
    hata: "border-eksik-cizgi bg-eksik-acik text-eksik",
    basari: "border-uyum-cizgi bg-uyum-acik text-uyum",
  }[tone];
  return (
    <div role={tone === "hata" ? "alert" : "status"} className={`rounded-lg border px-3.5 py-2.5 text-sm font-medium ${cls} ${className}`}>
      {children}
    </div>
  );
}

export const inputCls =
  "w-full rounded-lg border border-cizgi bg-yuzey px-3 py-2.5 text-sm placeholder:text-soluk/70 focus:border-petrol focus:outline-none aria-[invalid=true]:border-eksik";

export function Chip({ on, ...p }: ComponentProps<"button"> & { on: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
        on ? "border-petrol bg-petrol text-white" : "border-cizgi bg-yuzey hover:border-petrol"
      }`}
      {...p}
    />
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-xl font-bold tracking-tight ${className}`}>
      Proof<span className="fosfor px-0.5">CV</span>
    </span>
  );
}

export function Mono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-mono text-[11px] uppercase tracking-wider text-soluk ${className}`}>{children}</span>;
}
