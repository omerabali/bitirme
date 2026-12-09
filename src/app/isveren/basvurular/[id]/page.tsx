// SAHİBİ: Kişi 3 (Murat) · Aday detayı (S-33, S-34). Başka şirketin başvurusu RLS ile dönmez → "bulunamadı".
import { Users } from "lucide-react";
import { Suspense } from "react";
import { EmptyState } from "@/components/kit";
import { ButtonLink } from "@/components/ui";
import { BasvuruDetay } from "@/features/isveren/BasvuruDetay";
import { EmployerLoading } from "@/features/isveren/EmployerShell";
import { applicationWithNote } from "@/features/isveren/veri";
import { requireCompany } from "@/lib/session";
import { serverDb } from "@/lib/supabase/server";

async function Data({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireCompany();
  const found = await applicationWithNote(await serverDb(), id);
  if (!found) {
    return <EmptyState icon={Users} title="Başvuru bulunamadı" text="Bu başvuru yok veya senin ilanlarına ait değil." action={<ButtonLink href="/isveren/basvurular">Başvurulara dön</ButtonLink>} />;
  }
  return <BasvuruDetay key={found.app.id} application={found.app} note={found.note} />;
}

export default function Page({ params }: PageProps<"/isveren/basvurular/[id]">) {
  return (
    <Suspense fallback={<EmployerLoading />}>
      <Data params={params} />
    </Suspense>
  );
}
