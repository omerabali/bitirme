"use client";

import { useRouter } from "next/navigation";
import { PublicShell } from "@/components/shell";
import { Badge, Button } from "@/components/ui";
import { hoverKart } from "@/components/kit";
import { PLANS } from "@/data/seed";
import { choosePlan } from "@/lib/actions";
import { update } from "@/lib/store";
import type { PlanId } from "@/lib/types";

export default function Plan() {
  const router = useRouter();
  const pick = (id: PlanId) => {
    update((s) => choosePlan(s, id));
    router.push("/aday");
  };
  return (
    <PublicShell>
      <div className="mx-auto mt-6 max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Planını seç</h1>
        <p className="mt-2 text-soluk">Ücretsiz planla da panonu, CV’ni, ilanları ve takip listeni kullanabilirsin.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {PLANS.map((p) => {
            const free = p.id === "ucretsiz";
            return (
              <article key={p.id} className={`rounded-xl border bg-yuzey p-5 ${free ? "border-2 border-petrol" : "border-cizgi"} ${hoverKart}`}>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold">{p.name}</h2>
                  {free ? <Badge tone="petrol">Önerilen</Badge> : <Badge>Ödeme yok</Badge>}
                </div>
                <p className="mt-1 text-sm text-soluk">{p.priceLabel}</p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {p.features.map((f) => (
                    <li key={f}>· {f}</li>
                  ))}
                </ul>
                <Button className="mt-5 w-full" variant={free ? "birincil" : "ikincil"} onClick={() => pick(p.id)}>
                  {free ? "Ücretsiz devam et" : "Pro’yu dene (örnek)"}
                </Button>
              </article>
            );
          })}
        </div>
      </div>
    </PublicShell>
  );
}
