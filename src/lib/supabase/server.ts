import "server-only";
// Sunucu istemcisi: sunucu bileşenleri ve sunucu işlemleri için. Her istekte oturum çerezlerinden kurulur;
// bütün sorgular oturumdaki kullanıcının yetkisiyle çalışır (RLS).
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "../database.types";
import { supabaseEnv } from "../env";

export async function serverDb() {
  const { url, key } = supabaseEnv();
  const store = await cookies();
  // Oturum belirteci süresi Date.now() ile denetlenir; bu değer istek anında üretilmeli (önceden işlenmez)
  await io();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Sunucu bileşeninden çağrıldıysa çerez yazılamaz; oturumu proxy tazeler.
        }
      },
    },
  });
}

export type Db = Awaited<ReturnType<typeof serverDb>>;
