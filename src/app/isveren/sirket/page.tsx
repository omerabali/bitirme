// SAHİBİ: Kişi 3 (Murat) · Şirket profili (S-15)
import { Suspense } from "react";
import { EmployerLoading } from "@/features/isveren/EmployerShell";
import { SirketFormu } from "@/features/isveren/SirketFormu";
import { getEmployerState } from "@/lib/session";

async function Data() {
  const { company } = await getEmployerState();
  return <SirketFormu company={company} />;
}

export default function Page() {
  return (
    <Suspense fallback={<EmployerLoading />}>
      <Data />
    </Suspense>
  );
}
