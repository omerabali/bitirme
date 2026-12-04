"use client";
// SAHİBİ: Geliştirici A · Demo: hesap oluşturulmaz, bilgiler yalnızca profile taşınır. 1. ayda Supabase Auth bağlanacak.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicShell } from "@/components/shell";
import { Button, ButtonLink, Card, Field, inputCls } from "@/components/ui";

export default function Kayit() {
  const router = useRouter();
  const [fullName, setFullName] = useState("Elif Kaya");
  const [email, setEmail] = useState("elif.kaya@ornek.com");

  return (
    <PublicShell right={<ButtonLink href="/giris" variant="sade">Giriş yap</ButtonLink>}>
      <div className="mx-auto mt-8 max-w-md">
        <h1 className="font-display text-3xl font-bold">Hesabını oluştur</h1>
        <p className="mt-2 text-soluk">Demo sürümde gerçek hesap açılmaz; bilgiler bu tarayıcıda kalır.</p>
        <Card className="mt-6">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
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
            <Field label="Şifre" hint="Demo sürümde kaydedilmez.">
              <input className={inputCls} type="password" defaultValue="demo1234" />
            </Field>
            <Button type="submit" className="w-full">
              Devam et
            </Button>
          </form>
        </Card>
      </div>
    </PublicShell>
  );
}
