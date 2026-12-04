"use client";

import {
  Briefcase,
  Building2,
  LayoutDashboard,
  Menu,
  PlusCircle,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Avatar, SideLink } from "@/components/kit";
import { DUR, EASE } from "@/components/motion";
import { Badge, Logo } from "@/components/ui";
import { EmployerStateProvider, useEmployerState } from "@/features/isveren/EmployerStateContext";

const NAV_ITEMS = [
  { href: "/isveren", label: "Pano", icon: LayoutDashboard, exact: true },
  { href: "/isveren/ilanlar", label: "İlanlarım", icon: Briefcase, exact: true },
  { href: "/isveren/ilan/yeni", label: "Yeni ilan", icon: PlusCircle, exact: false },
  { href: "/isveren/basvurular", label: "Başvurular", icon: Users, exact: false },
  { href: "/isveren/sirket", label: "Şirket profili", icon: Building2, exact: false },
] as const;

function IsverenShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { companyProfile, applicants } = useEmployerState();

  const newCount = applicants.filter((a) => a.stage === "yeni").length;

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen bg-kagit text-murekkep">
      {/* Üst çubuk */}
      <header className="sticky top-0 z-30 border-b border-cizgi bg-yuzey">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 lg:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={mobileOpen}
            className="grid h-9 w-9 place-items-center rounded-lg border border-cizgi bg-yuzey text-murekkep transition-colors hover:border-petrol lg:hidden"
          >
            {mobileOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>

          <Link href="/" aria-label="ProofCV ana sayfa" className="shrink-0">
            <Logo />
          </Link>

          <Badge tone="petrol">İşveren</Badge>

          <div className="ml-auto flex min-w-0 items-center gap-2.5">
            <span className="hidden truncate text-sm font-medium text-murekkep sm:inline">
              {companyProfile.name}
            </span>
            <Badge tone="uyum">İlan yayımlamak ücretsiz</Badge>
          </div>
        </div>
      </header>

      {/* Mobil açılır menü */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: DUR.kisa, ease: EASE }}
            className="overflow-hidden border-b border-cizgi bg-yuzey lg:hidden"
          >
            <nav aria-label="İşveren mobil menüsü" className="space-y-1 px-4 py-3">
              <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-kagit px-3 py-2">
                <Avatar name={companyProfile.name} size={32} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-murekkep">{companyProfile.name}</p>
                  <p className="truncate text-xs text-soluk">
                    {companyProfile.sector} · {companyProfile.city}
                  </p>
                </div>
              </div>
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(item.href, item.exact) ? "page" : undefined}
                >
                  <SideLink
                    icon={item.icon}
                    label={item.label}
                    active={isActive(item.href, item.exact)}
                    badge={
                      item.href === "/isveren/basvurular" && newCount > 0 ? (
                        <span className="rounded-full bg-fosfor px-1.5 py-0.5 text-[11px] font-bold text-murekkep">
                          {newCount}
                        </span>
                      ) : undefined
                    }
                  />
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Masaüstü 240px yan menü + içerik */}
      <div className="mx-auto flex max-w-[1440px] gap-6 px-4 py-6 lg:px-6 lg:py-8">
        <aside className="hidden w-[240px] shrink-0 lg:block">
          <div className="sticky top-20 space-y-4">
            <div className="rounded-xl border border-cizgi bg-yuzey p-3.5">
              <div className="flex items-center gap-2.5">
                <Avatar name={companyProfile.name} size={38} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-murekkep">{companyProfile.name}</p>
                  <p className="truncate text-xs text-soluk">
                    {companyProfile.sector} · {companyProfile.city}
                  </p>
                </div>
              </div>
            </div>

            <nav aria-label="İşveren panel menüsü" className="space-y-1 rounded-xl border border-cizgi bg-yuzey p-2.5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href, item.exact) ? "page" : undefined}
                  className="block"
                >
                  <SideLink
                    icon={item.icon}
                    label={item.label}
                    active={isActive(item.href, item.exact)}
                    badge={
                      item.href === "/isveren/basvurular" && newCount > 0 ? (
                        <span className="rounded-full bg-fosfor px-1.5 py-0.5 text-[11px] font-bold text-murekkep">
                          {newCount}
                        </span>
                      ) : undefined
                    }
                  />
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 max-w-[1200px] flex-1">{children}</main>
      </div>
    </div>
  );
}

export default function IsverenLayout({ children }: { children: ReactNode }) {
  return (
    <EmployerStateProvider>
      <Suspense fallback={null}>
        <IsverenShell>{children}</IsverenShell>
      </Suspense>
    </EmployerStateProvider>
  );
}
