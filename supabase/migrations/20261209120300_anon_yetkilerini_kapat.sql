-- ProofCV · Migration 4 · Giriş yapmamış ziyaretçinin (anon) işlem çağırma izni kaldırılır.
-- Supabase bulut projesinde fonksiyonlar oluşturulurken anon'a varsayılan EXECUTE verilir;
-- işlemler zaten girişsiz isteği reddediyordu (GIRIS_GEREKLI), bu migration izni de kapatır.
revoke execute on function
  public.choose_plan(public.plan_id),
  public.remaining_usage(),
  public.record_match_run(uuid, uuid, jsonb, jsonb),
  public.save_cv_version(jsonb, uuid, public.cv_version_reason, uuid, uuid, text),
  public.apply_to_job(uuid, uuid, uuid, text)
from public, anon;
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
