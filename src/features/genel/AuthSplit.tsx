import type { ReactNode } from "react";
import { PublicShell } from "@/components/shell";
import { Logo } from "@/components/ui";

export function AuthSplit({ children, aside }: { children: ReactNode; aside: ReactNode }) {
  return (
    <PublicShell>
      <div className="mx-auto grid max-w-5xl items-center gap-10 pt-6 lg:grid-cols-2 lg:pt-12">
        <div>{children}</div>
        <aside className="hidden rounded-xl border border-cizgi bg-yuzey p-6 lg:block">
          <Logo />
          {aside}
        </aside>
      </div>
    </PublicShell>
  );
}
