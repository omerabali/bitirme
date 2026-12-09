"use client";

import { BriefcaseBusiness, FileText, LayoutDashboard, ListChecks, LogOut, Menu, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Avatar, SideLink, Skeleton } from "@/components/kit";
import { Badge, Button, Logo } from "@/components/ui";
import { signOut } from "@/lib/server/hesap";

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
        <SignOutButton />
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

/** Menüde "Çıkış yap" (S-04): oturum kapanır, açılışa dönülür */
export function SignOutButton() {
  return (
    <form action={signOut}>
      <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-soluk transition-colors hover:bg-kagit hover:text-murekkep">
        <LogOut size={18} aria-hidden /> Çıkış yap
      </button>
    </form>
  );
}

export function CandidateShell({ name, remaining, children }: { name: string; remaining: number; children: ReactNode }) {
  const path = usePathname();
  const active = (href: string) =>
    path === href ||
    (href === "/aday/ilanlar" && path.startsWith("/aday/ilan/")) ||
    (href === "/aday/cv" && path.startsWith("/aday/cv/"));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-cizgi bg-yuzey p-5 lg:flex">
        <Link href="/" aria-label="ProofCV ana sayfa" className="inline-flex self-start rounded-lg p-1 hover:text-petrol"><Logo /></Link>
        <nav aria-label="Aday menüsü" className="mt-8 grid gap-2">
          {links.map(({ href, label, icon }) => (
            <Link key={href} href={href} className="rounded-lg hover:opacity-90" aria-current={active(href) ? "page" : undefined}>
              <SideLink icon={icon} label={label} active={active(href)} />
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-cizgi pt-3"><SignOutButton /></div>
      </aside>
      <div className="min-w-0">
        <header className="border-b border-cizgi bg-yuzey">
          <div className="mx-auto flex min-h-16 max-w-[1200px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2 sm:px-6">
            <Link href="/" aria-label="ProofCV ana sayfa" className="rounded-lg hover:text-petrol lg:hidden"><Logo /></Link>
            <div className="ml-auto flex min-w-0 items-center gap-2">
              <Link href="/aday/ayarlar?sekme=plan" className="rounded-md" title="Bu ayki kalan eşleştirme hakkı">
                <Badge tone={remaining > 0 ? "petrol" : "eksik"}>{remaining} eşleştirme hakkı</Badge>
              </Link>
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
