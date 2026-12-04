"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthSplit } from "@/features/genel/AuthSplit";
import { Button, ButtonLink, Field, inputCls } from "@/components/ui";

export default function Kayit() {
  const router = useRouter();
  const [side, setSide] = useState<"aday" | "isveren">("aday");
  const [fullName, setFullName] = useState("Elif Kaya");
  const [email, setEmail] = useState("elif.kaya@ornek.com");

  return (
    <AuthSplit
      aside={
        <p className="mt-4 text-[15px] leading-relaxed text-soluk">
          {side === "aday"
            ? "Kısa sorulardan sonra ilanlar şehrine ve çalışma türüne göre sıralanır. Hesap bu tarayıcıda kalır."
            : "İlan yayımlamak ücretsiz. Başvurular kendi panelinde toplanır."}
        </p>
      }
    >
      <div className="mb-4 flex justify-end lg:hidden">
        <ButtonLink href="/giris" variant="sade">
          Giriş yap
        </ButtonLink>
      </div>
      <h1 className="font-display text-3xl font-bold">Hesabını oluştur</h1>
      <p className="mt-2 text-soluk">Bu sürümde gerçek hesap açılmaz. Bilgiler bu tarayıcıda kalır.</p>
      <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Hesap türü">
        {(
          [
            ["aday", "Aday"],
            ["isveren", "İşveren"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={side === id}
            className={`rounded-lg border px-3 py-2.5 text-sm font-semibold ${side === id ? "border-petrol bg-petrol text-white" : "border-cizgi bg-yuzey hover:border-petrol"}`}
            onClick={() => setSide(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (side === "isveren") {
            router.push("/isveren");
            return;
          }
          sessionStorage.setItem("proofcv-kayit", JSON.stringify({ fullName, email }));
          router.push("/baslangic");
        }}
      >
        <Field label="Ad soyad">
          <input className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </Field>
        <Field label="E-posta">
          <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Şifre" hint="Bu sürümde kaydedilmez.">
          <input className={inputCls} type="password" defaultValue="demo1234" />
        </Field>
        <Button type="submit" className="w-full">
          {side === "aday" ? "Devam et" : "İlan paneline geç"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-soluk">
        Hesabın var mı?{" "}
        <ButtonLink href="/giris" variant="sade">
          Giriş yap
        </ButtonLink>
      </p>
    </AuthSplit>
  );
}
