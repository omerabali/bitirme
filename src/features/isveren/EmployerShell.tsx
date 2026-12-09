"use client";

// SAHİBİ: Kişi 3 (Murat) · İşveren paneli çerçevesi (I2-07): menü, şirket kartı, yeni başvuru sayısı, çıkış.
import {
  Briefcase,
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Avatar, SideLink, Skeleton } from "@/components/kit";
import { DUR, EASE } from "@/components/motion";
import { Badge, Logo } from "@/components/ui";
import { signOut } from "@/lib/server/hesap";
import type { Company } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/isveren", label: "Pano", icon: LayoutDashboard, exact: true },
  { href: "/isveren/ilanlar", label: "İlanlarım", icon: Briefcase, exact: true },
  { href: "/isveren/ilan/yeni", label: "Yeni ilan", icon: PlusCircle, exact: false },
  { href: "/isveren/basvurular", label: "Başvurular", icon: Users, exact: false },
  { href: "/isveren/sirket", label: "Şirket profili", icon: Building2, exact: false },
] as const;

function SignOut({ koyu = false }: { koyu?: boolean }) {
  return (
    <form action={signOut}>
      <button type="submit" className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-sm font-medium transition-colors ${koyu ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-soluk hover:bg-kagit hover:text-murekkep"}`}>
        <LogOut size={18} aria-hidden /> Çıkış yap
      </button>
    </form>
  );
}

export function EmployerShell({ company, newCount, userName, children }: { company: Company | null; newCount: number; userName: string; children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  // Şirket yoksa yalnızca şirket profili açık (I2-01)
  const items = company ? NAV_ITEMS : NAV_ITEMS.filter((i) => i.href === "/isveren/sirket");
  const companyProfile = company ?? { name: "Şirket profilini doldur", sector: userName, city: "" };

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navList = (koyu: boolean, close?: () => void) =>
    items.map((item) => (
      <Link key={item.href} href={item.href} onClick={close} aria-current={isActive(item.href, item.exact) ? "page" : undefined} className="block rounded-md">
        <SideLink koyu={koyu} icon={item.icon} label={item.label} active={isActive(item.href, item.exact)}
          badge={item.href === "/isveren/basvurular" && newCount > 0 ? (
                  <span className="rounded-full bg-form px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-white">{newCount}</span>
                ) : undefined} />
      </Link>
    ));
  const companyLine = [companyProfile.sector, companyProfile.city].filter(Boolean).join(" · ");

  return (
    <div className="min-h-dvh text-murekkep lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* Masaüstü kurşun ray: işveren cevap kâğıdını okuyan taraf */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-murekkep py-5 pl-6 pr-4 text-white lg:flex">
        <span aria-hidden className="absolute inset-y-6 left-0 w-[7px] bg-[repeating-linear-gradient(to_bottom,var(--color-form)_0_6px,transparent_6px_22px)]" />
        <Link href="/" aria-label="ProofCV ana sayfa" className="inline-flex self-start rounded-md px-1 py-0.5"><Logo tone="acik" /></Link>
        <p className="mt-1 px-1 text-xs font-semibold text-isaret">İşveren paneli</p>
        <div className="mt-7 flex items-center gap-2.5 rounded-md border border-white/15 p-2.5">
          <Avatar name={companyProfile.name} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{companyProfile.name}</p>
            {companyLine && <p className="truncate text-xs text-white/65">{companyLine}</p>}
          </div>
        </div>
        <nav aria-label="İşveren panel menüsü" className="mt-5 grid gap-1">{navList(true)}</nav>
        <div className="mt-auto border-t border-white/15 pt-3"><SignOut koyu /></div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-cizgi bg-yuzey/85 backdrop-blur-sm">
          <div className="mx-auto flex min-h-16 max-w-[1200px] items-center gap-3 px-4 py-2 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
              aria-expanded={mobileOpen}
              className="grid h-9 w-9 place-items-center rounded-md border border-kursun-cizgi bg-yuzey transition-colors hover:border-murekkep lg:hidden"
            >
              {mobileOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
            </button>
            <Link href="/" aria-label="ProofCV ana sayfa" className="shrink-0 rounded-md lg:hidden"><Logo /></Link>
            <div className="ml-auto flex min-w-0 items-center gap-2.5">
              <span className="hidden truncate text-sm font-medium sm:inline lg:hidden">{companyProfile.name}</span>
              <Badge tone="uyum">İlan yayımlamak ücretsiz</Badge>
            </div>
          </div>
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduce ? undefined : { opacity: 0, height: 0 }}
                transition={{ duration: DUR.kisa, ease: EASE }}
                className="overflow-hidden border-t border-white/10 bg-murekkep text-white lg:hidden"
              >
                <nav aria-label="İşveren mobil menüsü" className="grid gap-1 px-4 py-3">
                  <div className="mb-2 flex items-center gap-2.5 rounded-md border border-white/15 px-3 py-2">
                    <Avatar name={companyProfile.name} size={32} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{companyProfile.name}</p>
                      {companyLine && <p className="truncate text-xs text-white/65">{companyLine}</p>}
                    </div>
                  </div>
                  {navList(true, () => setMobileOpen(false))}
                  <SignOut koyu />
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

export function EmployerLoading() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-4 p-6" role="status" aria-label="Yükleniyor">
      <Skeleton className="h-12 w-full motion-reduce:animate-none" />
      <Skeleton className="h-28 w-full motion-reduce:animate-none" />
      <Skeleton className="h-64 w-full motion-reduce:animate-none" />
    </div>
  );
}
