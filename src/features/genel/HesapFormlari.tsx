"use client";
// Kayıt, giriş ve şifre sıfırlama formları (G2-05). Gönderim sunucu işlemleriyle (src/lib/server/hesap.ts).
import { Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState, useTransition } from "react";
import { Button, ButtonLink, Field, Notice, inputCls } from "@/components/ui";
import {
  requestPasswordReset, resendConfirmation, signIn, signUp, updatePassword, type FormState,
} from "@/lib/server/hesap";
import { AuthSplit } from "./AuthSplit";

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" className="w-full" disabled={pending} aria-busy={pending}>
      {pending && <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden />}
      {children}
    </Button>
  );
}

function PasswordInput({ name, autoComplete, invalid, describedBy }: { name: string; autoComplete: string; invalid?: boolean; describedBy?: string }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <input
        className={`${inputCls} pr-11`}
        type={show ? "text" : "password"}
        name={name}
        autoComplete={autoComplete}
        required
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-lg text-soluk hover:text-murekkep"
        aria-label={show ? "Şifreyi gizle" : "Şifreyi göster"}
      >
        {show ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />}
      </button>
    </span>
  );
}

function ConfirmEmail({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-[12px] bg-kursun-acik text-kursun">
        <MailCheck size={26} aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-3xl font-bold">E-postanı doğrula</h1>
      <p className="mt-2 text-soluk">
        <strong className="text-murekkep">{email}</strong> adresine bir bağlantı gönderdik. Bağlantıya tıklayınca hesabın açılır ve kaldığın yerden devam edersin.
      </p>
      <Button
        variant="ikincil"
        className="mt-6 w-full"
        disabled={pending || sent}
        onClick={() => start(async () => { await resendConfirmation(email); setSent(true); })}
      >
        {sent ? "Bağlantı yeniden gönderildi" : "Bağlantıyı yeniden gönder"}
      </Button>
      <p className="mt-4 text-sm text-soluk">
        Doğruladın mı? <ButtonLink href="/giris" variant="sade">Giriş yap</ButtonLink>
      </p>
    </div>
  );
}

export function KayitFormu() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});
  const [side, setSide] = useState<"aday" | "isveren">(
    (state.values?.role as "aday" | "isveren") ?? (params.get("rol") === "isveren" ? "isveren" : "aday"),
  );
  const f = state.fields ?? {};

  return (
    <AuthSplit
      aside={
        <p className="mt-4 text-[15px] leading-relaxed text-soluk">
          {side === "aday"
            ? "Kısa sorulardan sonra ilanlar şehrine ve çalışma türüne göre sıralanır. Hangi ilana neden uyduğunu CV’ndeki satırla görürsün."
            : "İlan yayımlamak ücretsiz. Başvurular, adayın gönderdiği CV sürümüyle birlikte kendi panelinde toplanır."}
        </p>
      }
    >
      {state.confirmEmail ? (
        <ConfirmEmail email={state.confirmEmail} />
      ) : (
        <>
          <h1 className="font-display text-3xl font-bold">Hesabını oluştur</h1>
          <p className="mt-2 text-soluk">Ücretsiz. Bir dakikadan kısa sürer.</p>
          <div className="mt-5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Hesap türü">
            {(
              [
                ["aday", "Aday", "İş veya staj arıyorum"],
                ["isveren", "İşveren", "İlan yayımlayacağım"],
              ] as const
            ).map(([id, label, sub]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={side === id}
                className={`rounded-[10px] border px-3 py-2.5 text-left transition-colors ${side === id ? "border-kursun bg-kursun text-white" : "border-cizgi bg-yuzey hover:border-kursun"}`}
                onClick={() => setSide(id)}
              >
                <span className="block text-sm font-semibold">{label}</span>
                <span className={`block text-xs ${side === id ? "text-white/75" : "text-soluk"}`}>{sub}</span>
              </button>
            ))}
          </div>
          <form action={action} className="mt-5 space-y-4" noValidate>
            <input type="hidden" name="role" value={side} />
            {state.error && (
              <Notice tone="hata">
                {state.error}{" "}
                {state.error.includes("Giriş yap") && (
                  <Link href="/giris" className="underline underline-offset-2">Giriş sayfasına git</Link>
                )}
              </Notice>
            )}
            <Field label={side === "isveren" ? "Yetkili ad soyad" : "Ad soyad"} error={f.fullName}>
              <input className={inputCls} name="fullName" autoComplete="name" defaultValue={state.values?.fullName} required aria-invalid={!!f.fullName || undefined} />
            </Field>
            <Field label="E-posta" error={f.email}>
              <input className={inputCls} type="email" name="email" autoComplete="email" defaultValue={state.values?.email} required aria-invalid={!!f.email || undefined} />
            </Field>
            <Field label="Şifre" hint="En az 8 karakter; en az bir harf ve bir rakam." error={f.password}>
              <PasswordInput name="password" autoComplete="new-password" invalid={!!f.password} />
            </Field>
            <Submit pending={pending}>{side === "aday" ? "Hesabı oluştur ve devam et" : "İşveren hesabı oluştur"}</Submit>
            <p className="text-xs leading-relaxed text-soluk">
              Hesap oluşturarak CV’nin ve başvurularının bu hizmette saklanmasını kabul edersin. İşverenler yalnızca başvurduğun ilanda seçtiğin CV sürümünü görür.
            </p>
          </form>
          <p className="mt-4 text-sm text-soluk">
            Hesabın var mı? <ButtonLink href="/giris" variant="sade">Giriş yap</ButtonLink>
          </p>
        </>
      )}
    </AuthSplit>
  );
}

export function GirisFormu() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  const next = params.get("next") ?? "";
  const info = params.get("dogrulandi")
    ? "E-postan doğrulandı. Şimdi giriş yapabilirsin."
    : params.get("baglanti") === "gecersiz"
      ? "Bağlantının süresi dolmuş veya daha önce kullanılmış. Gerekirse yeniden iste."
      : next
        ? "Bu sayfayı görmek için giriş yap."
        : null;

  return (
    <AuthSplit
      aside={
        <p className="mt-4 text-[15px] leading-relaxed text-soluk">
          Aday tarafında CV sürümlerin, eşleşen ilanların ve başvuruların; işveren tarafında ilanların ve gelen başvurular seni bekliyor.
        </p>
      }
    >
      <h1 className="font-display text-3xl font-bold">Giriş yap</h1>
      <p className="mt-2 text-soluk">Kaldığın yerden devam et.</p>
      <form action={action} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="next" value={next} />
        {info && !state.error && <Notice tone={params.get("baglanti") ? "uyari" : "bilgi"}>{info}</Notice>}
        {state.error && <Notice tone="hata">{state.error}</Notice>}
        <Field label="E-posta">
          <input className={inputCls} type="email" name="email" autoComplete="email" defaultValue={state.values?.email} required aria-invalid={!!state.error || undefined} />
        </Field>
        <div>
          <Field label="Şifre">
            <PasswordInput name="password" autoComplete="current-password" invalid={!!state.error} />
          </Field>
          <Link href="/sifre-sifirla" className="mt-1.5 inline-block text-sm font-semibold underline decoration-form/50 hover:decoration-form underline-offset-4">
            Şifremi unuttum
          </Link>
        </div>
        <Submit pending={pending}>Giriş yap</Submit>
      </form>
      {state.confirmEmail && (
        <Button variant="ikincil" className="mt-3 w-full" onClick={() => resendConfirmation(state.confirmEmail!)}>
          Doğrulama bağlantısını yeniden gönder
        </Button>
      )}
      <p className="mt-4 text-sm text-soluk">
        Hesabın yok mu? <ButtonLink href="/kayit" variant="sade">Hesap oluştur</ButtonLink>
      </p>
    </AuthSplit>
  );
}

export function SifreSifirlaFormu() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, {});
  return (
    <AuthSplit aside={<p className="mt-4 text-[15px] leading-relaxed text-soluk">Bağlantı tek kullanımlıktır ve kısa sürede geçersiz olur.</p>}>
      <h1 className="font-display text-3xl font-bold">Şifreni sıfırla</h1>
      {state.sent ? (
        <>
          <Notice tone="basari" className="mt-5">
            Bu e-postayla bir hesap varsa sıfırlama bağlantısı gönderildi. Gelen kutunu (ve gereksiz klasörünü) kontrol et.
          </Notice>
          <ButtonLink href="/giris" variant="ikincil" className="mt-5 w-full">Giriş sayfasına dön</ButtonLink>
        </>
      ) : (
        <>
          <p className="mt-2 text-soluk">Hesabının e-postasını yaz; yeni şifre belirleme bağlantısı gönderelim.</p>
          <form action={action} className="mt-6 space-y-4" noValidate>
            {state.error && <Notice tone="hata">{state.error}</Notice>}
            <Field label="E-posta" error={state.fields?.email}>
              <input className={inputCls} type="email" name="email" autoComplete="email" defaultValue={state.values?.email} required aria-invalid={!!state.fields?.email || undefined} />
            </Field>
            <Submit pending={pending}>Bağlantı gönder</Submit>
          </form>
          <p className="mt-4 text-sm text-soluk">
            Hatırladın mı? <ButtonLink href="/giris" variant="sade">Giriş yap</ButtonLink>
          </p>
        </>
      )}
    </AuthSplit>
  );
}

export function YeniSifreFormu() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, {});
  const f = state.fields ?? {};
  return (
    <AuthSplit aside={<p className="mt-4 text-[15px] leading-relaxed text-soluk">Yeni şifren kaydedilince eski şifren çalışmaz.</p>}>
      <h1 className="font-display text-3xl font-bold">Yeni şifre belirle</h1>
      <form action={action} className="mt-6 space-y-4" noValidate>
        {state.error && (
          <Notice tone="hata">
            {state.error} <Link href="/sifre-sifirla" className="underline underline-offset-2">Yeniden iste</Link>
          </Notice>
        )}
        <Field label="Yeni şifre" hint="En az 8 karakter; en az bir harf ve bir rakam." error={f.password}>
          <PasswordInput name="password" autoComplete="new-password" invalid={!!f.password} />
        </Field>
        <Field label="Yeni şifre (tekrar)" error={f.again}>
          <PasswordInput name="again" autoComplete="new-password" invalid={!!f.again} />
        </Field>
        <Submit pending={pending}>Şifreyi kaydet</Submit>
      </form>
    </AuthSplit>
  );
}
