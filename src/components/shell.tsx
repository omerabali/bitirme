"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "./ui";

/** Her sayfanın en üstünde: bu ekranlardaki kişi, kurum ve ilanların örnek olduğunu söyler. */
export function DemoBar() {
  return (
    <div className="bg-murekkep px-4 py-1.5 text-center text-xs text-white/85">
      Demo sürüm · Kişi, kurum ve ilanlar örnek veridir ·{" "}
      <Link href="/demo" className="font-semibold text-fosfor underline-offset-2 hover:underline">
        Demo kontrolü
      </Link>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const path = usePathname();
  const on = path === href || (href !== "/aday" && href !== "/isveren" && path.startsWith(href));
  return (
    <Link
      href={href}
      aria-current={on ? "page" : undefined}
      className={`rounded-md px-3 py-1.5 text-sm font-medium ${on ? "bg-kagit text-murekkep" : "text-soluk hover:text-murekkep"}`}
    >
      {children}
    </Link>
  );
}

export function AppShell({ side, children }: { side: "aday" | "isveren"; children: ReactNode }) {
  const links =
    side === "aday"
      ? [
          ["/aday", "Panom"],
          ["/aday/ayarlar", "Ayarlar"],
        ]
      : [
          ["/isveren", "İlanlarım"],
          ["/isveren/ilan/yeni", "Yeni ilan"],
        ];
  return (
    <>
      <DemoBar />
      <header className="border-b border-cizgi bg-yuzey">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" aria-label="ProofCV ana sayfa">
            <Logo />
          </Link>
          <span className="rounded-md border border-cizgi px-2 py-0.5 text-xs font-semibold text-soluk">
            {side === "aday" ? "Aday" : "İşveren"}
          </span>
          <nav className="ml-auto flex gap-1">
            {links.map(([h, l]) => (
              <NavLink key={h} href={h}>
                {l}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">{children}</main>
    </>
  );
}

/** Landing, kayıt ve onboarding gibi panel dışı sayfalar için */
export function PublicShell({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <>
      <DemoBar />
      <header className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-4">
        <Link href="/" aria-label="ProofCV ana sayfa">
          <Logo />
        </Link>
        <div className="ml-auto flex items-center gap-2">{right}</div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16">{children}</main>
    </>
  );
}
