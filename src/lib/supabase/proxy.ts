// Proxy için: oturum çerezini tazeler ve kullanıcının kimliğini, rolünü döndürür.
// Rol burada yalnızca yönlendirme kolaylığı içindir; asıl güvenlik RLS'tedir (docs/03 bölüm 5.4).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "../database.types";
import { supabaseEnv } from "../env";

export async function refreshSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, key } = supabaseEnv();
  const db = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  // getClaims oturum belirtecini doğrular; gerekirse yeniler (çerezler setAll ile yazılır).
  const { data } = await db.auth.getClaims();
  const claims = data?.claims;
  const meta = (claims?.user_metadata ?? {}) as { role?: string };
  return {
    response: () => response,
    userId: claims?.sub ?? null,
    role: meta.role === "isveren" ? ("isveren" as const) : claims?.sub ? ("aday" as const) : null,
  };
}
