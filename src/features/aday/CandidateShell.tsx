"use client";

import { BriefcaseBusiness, FileText, LayoutDashboard, ListChecks, Menu, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Avatar, SideLink, Skeleton } from "@/components/kit";
import { Badge, Button, Logo } from "@/components/ui";
import { useCandidateGuard } from "@/components/useCandidateGuard";
import { remainingRuns } from "@/lib/actions";
import { exampleName } from "./presentation";

const links = [
  { href: "/aday", label: "Panom", icon: LayoutDashboard },
  { href: "/aday/ilanlar", label: "İlanlar", icon: BriefcaseBusiness },
  { href: "/aday/cv", label: "CV Stüdyosu", icon: FileText },
  { href: "/aday/basvurular", label: "Başvurularım", icon: ListChecks },
  { href: "/aday/ayarlar", label: "Ayarlar", icon: Settings },
];

function MobileMenu({ active }: { active: (href: string) => boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-cizgi px-4 py-2 sm:px-6 lg:hidden">
      <Button type="button" variant="ikincil" aria-expanded={open} aria-controls="aday-mobil-menu"
        onClick={() => setOpen((previous) => !previous)}>
        <Menu size={18} aria-hidden /> Aday menüsü
      </Button>
      <nav id="aday-mobil-menu" aria-label="Aday mobil menüsü" hidden={!open} className={open ? "mt-2 grid gap-1" : undefined}>
        {links.map(({ href, label, icon }) => (
          <Link key={href} href={href} aria-current={active(href) ? "page" : undefined}
            onClick={() => setOpen(false)} className="rounded-lg hover:opacity-90">
            <SideLink icon={icon} label={label} active={active(href)} />
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PanelSkeleton() {
  return (
    <div role="status" aria-label="Panel yükleniyor" className="mx-auto w-full max-w-[1200px] space-y-4 p-6">
      <Skeleton className="h-8 w-40 motion-reduce:animate-none" />
      <Skeleton className="h-28 w-full motion-reduce:animate-none" />
      <Skeleton className="h-48 w-full motion-reduce:animate-none" />
    </div>
  );
}

export function CandidateShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { state, ok } = useCandidateGuard();
  const [minLoadingElapsed, setMinLoadingElapsed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMinLoadingElapsed(true), 300);
    return () => clearTimeout(timer);
  }, []);
  const active = (href: string) => path === href || (href === "/aday/ilanlar" && path.startsWith("/aday/ilan/"));

  if (!ok || !minLoadingElapsed || !state.profile) return <PanelSkeleton />;
  const name = exampleName(state.profile.fullName);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh border-r border-cizgi bg-yuzey p-5 lg:block">
        <Link href="/" aria-label="ProofCV ana sayfa" className="inline-flex rounded-lg p-1 hover:text-petrol"><Logo /></Link>
        <nav aria-label="Aday menüsü" className="mt-8 grid gap-2">
          {links.map(({ href, label, icon }) => (
            <Link key={href} href={href} className="rounded-lg hover:opacity-90" aria-current={active(href) ? "page" : undefined}>
              <SideLink icon={icon} label={label} active={active(href)} />
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="border-b border-cizgi bg-yuzey">
          <div className="mx-auto flex min-h-16 max-w-[1200px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
            <Link href="/" aria-label="ProofCV ana sayfa" className="rounded-lg hover:text-petrol lg:hidden"><Logo /></Link>
            <div className="ml-auto flex min-w-0 items-center gap-2">
              <Badge tone="petrol">{remainingRuns(state)} hak kaldı</Badge>
              <Avatar name={name} size={32} />
              <span className="min-w-0 break-words text-sm font-semibold">{name}</span>
            </div>
          </div>
          <MobileMenu key={path} active={active} />
        </header>
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 lg:pb-8">{children}</main>
      </div>
    </div>
  );
}
