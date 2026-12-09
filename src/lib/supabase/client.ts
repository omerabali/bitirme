"use client";
// Tarayıcı istemcisi: yalnızca istemci bileşenlerinde (ör. dosya yükleme) kullanılır.
// Veri okuma ve yazmanın çoğu sunucu bileşenlerinde ve sunucu işlemlerinde yapılır.
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "../database.types";

let client: ReturnType<typeof createBrowserClient<Database>> | undefined;

export function browserDb() {
  if (!client) {
    client = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    );
  }
  return client;
}
