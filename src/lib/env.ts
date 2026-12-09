// Ortam değişkenleri. Yalnızca "publishable" (eski adıyla anon) anahtar kullanılır;
// gizli/servis anahtarı bu uygulamada hiçbir yerde kullanılmaz (docs/03 bölüm 12).
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase bağlantısı tanımlı değil. .env.example dosyasını .env.local olarak kopyalayıp NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY değerlerini doldurun.",
    );
  }
  return { url, key };
}
