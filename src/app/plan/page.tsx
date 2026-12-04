"use client";
// SAHİBİ: Geliştirici A · Plan seçimi. "Ücretsiz devam et" her zaman açıkça görünür. Demo’da ödeme alınmaz.
import { useRouter } from "next/navigation";
import { PublicShell } from "@/components/shell";
import { Badge, Button, Card } from "@/components/ui";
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
          {PLANS.map((p) => (
            <Card key={p.id} className={p.id === "ucretsiz" ? "border-2 border-petrol" : ""}>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-xl font-bold">{p.name}</h2>
                {p.id === "pro" && <Badge>Demo: ödeme yok</Badge>}
              </div>
              <p className="mt-1 text-sm text-soluk">{p.priceLabel}</p>
              <ul className="mt-4 space-y-1.5 text-sm">
                {p.features.map((f) => (
                  <li key={f}>· {f}</li>
                ))}
              </ul>
              <Button
                className="mt-5 w-full"
                variant={p.id === "ucretsiz" ? "birincil" : "ikincil"}
                onClick={() => pick(p.id)}
              >
                {p.id === "ucretsiz" ? "Ücretsiz devam et" : "Pro’yu dene (örnek)"}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
