-- ProofCV · Migration 2 · Yetki ve işlemler (v0.2)
-- Kayıt tetikleyicisi, yardımcı yetki fonksiyonları, RLS politikaları, sütun izinleri,
-- iş kuralı tetikleyicileri ve birden çok kaydı değiştiren işlemler (docs/03 bölüm 5–7).
--
-- Okurken bilinmesi gerekenler:
-- * RLS izin vermediğinde okuma hata vermeden BOŞ döner, güncelleme 0 satır etkiler.
-- * Tetikleyicilerdeki "current_user = 'authenticated'" kontrolü, isteğin doğrudan kullanıcıdan
--   (Data API) mi yoksa aşağıdaki SECURITY DEFINER işlemlerden mi geldiğini ayırır.
-- * Hata kodları mesajın başında BÜYÜK_HARF olarak döner; uygulama bunları Türkçe metne çevirir
--   (src/lib/errors.ts).

-- ---------------------------------------------------------------------------
-- 1. Varsayılan izinleri kapat; her şey aşağıda tek tek açılır
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Kayıt tetikleyicisi (S-01)
-- ---------------------------------------------------------------------------
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public.user_role;
  v_name text;
begin
  v_role := case new.raw_user_meta_data ->> 'role' when 'isveren' then 'isveren'::public.user_role else 'aday'::public.user_role end;
  v_name := left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 80);
  if char_length(v_name) < 2 then
    v_name := 'Yeni kullanıcı';
  end if;

  insert into public.profiles (id, role, full_name, email)
  values (new.id, v_role, v_name, coalesce(new.email, ''));

  if v_role = 'aday' then
    insert into public.candidate_profiles (user_id) values (new.id);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- E-posta değişirse (v0.9) profil de güncellenir
create or replace function private.sync_user_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function private.sync_user_email();

-- ---------------------------------------------------------------------------
-- 3. Yardımcı yetki fonksiyonları
-- ---------------------------------------------------------------------------
-- SECURITY DEFINER: politikalar birbirinin tablosuna bakarken sonsuz döngüye girmesin diye.
-- Hepsi yalnızca oturumdaki kullanıcı (auth.uid()) için cevap verir.

create or replace function private.my_role()
returns public.user_role
language sql stable security definer set search_path = ''
as $$ select role from public.profiles where id = (select auth.uid()) $$;

create or replace function private.owns_company(p_company_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.companies c where c.id = p_company_id and c.owner_id = (select auth.uid()))
$$;

create or replace function private.owns_job(p_job_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.jobs j join public.companies c on c.id = j.company_id
    where j.id = p_job_id and c.owner_id = (select auth.uid())
  )
$$;

create or replace function private.owns_application(p_application_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    join public.companies c on c.id = j.company_id
    where a.id = p_application_id and c.owner_id = (select auth.uid())
  )
$$;

-- Aday bu ilanı takip ediyor veya başvurmuş mu? (kapanan ilanı "Kapandı" etiketiyle görebilmesi için)
create or replace function private.has_job_relation(p_job_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.tracking t where t.job_id = p_job_id and t.owner_id = (select auth.uid()))
      or exists (select 1 from public.applications a where a.job_id = p_job_id and a.candidate_id = (select auth.uid()))
$$;

-- İşveren: bu aday kendi ilanlarımdan birine başvurmuş mu?
create or replace function private.applied_to_my_job(p_candidate_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    join public.companies c on c.id = j.company_id
    where a.candidate_id = p_candidate_id and c.owner_id = (select auth.uid())
  )
$$;

-- İşveren: bu CV sürümü bana bir başvuruda gönderildi mi? (yalnızca o sürüm görünür)
create or replace function private.version_sent_to_me(p_version_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.applications a
    join public.jobs j on j.id = a.job_id
    join public.companies c on c.id = j.company_id
    where a.cv_version_id = p_version_id and c.owner_id = (select auth.uid())
  )
$$;

create or replace function private.job_is_open(p_job_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.jobs j where j.id = p_job_id and j.status = 'yayinda')
$$;

revoke all on all functions in schema private from public, anon;
grant execute on function
  private.my_role(), private.owns_company(uuid), private.owns_job(uuid), private.owns_application(uuid),
  private.has_job_relation(uuid), private.applied_to_my_job(uuid), private.version_sent_to_me(uuid),
  private.job_is_open(uuid)
to authenticated;

-- ---------------------------------------------------------------------------
-- 4. RLS: bütün tablolarda açık
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.candidate_profiles enable row level security;
alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.cvs enable row level security;
alter table public.cv_versions enable row level security;
alter table public.cv_files enable row level security;
alter table public.applications enable row level security;
alter table public.application_notes enable row level security;
alter table public.tracking enable row level security;
alter table public.plan_limits enable row level security;
alter table public.usage_periods enable row level security;
alter table public.usage_events enable row level security;
alter table public.match_runs enable row level security;

-- profiles: kendi; işveren kendi ilanına başvuranın adını görür. Kullanıcı yalnızca adını değiştirir.
create policy profiles_okuma on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.applied_to_my_job(id));
create policy profiles_guncelleme on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated;

-- candidate_profiles: yalnızca kendi
create policy aday_profil_okuma on public.candidate_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy aday_profil_guncelleme on public.candidate_profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select on public.candidate_profiles to authenticated;
grant update (search_status, target_role, city, work_types, remote_ok, goals, onboarding_done)
  on public.candidate_profiles to authenticated;

-- companies: giriş yapmış herkes okur; işveren kendi adına bir şirket açar ve onu düzenler
create policy sirket_okuma on public.companies for select to authenticated using (true);
create policy sirket_ekleme on public.companies for insert to authenticated
  with check (owner_id = (select auth.uid()) and private.my_role() = 'isveren');
create policy sirket_guncelleme on public.companies for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select on public.companies to authenticated;
grant insert (owner_id, name, sector, city, about, website) on public.companies to authenticated;
grant update (name, sector, city, about, website) on public.companies to authenticated;

-- jobs: yayındakini herkes; taslak/kapalı/incelemedekini şirket sahibi; aday takip ettiği
-- veya başvurduğu taslak olmayan ilanı görür. Silme yok.
create policy ilan_okuma on public.jobs for select to authenticated
  using (
    (status = 'yayinda' and source_type <> 'dis-manuel')
    or private.owns_company(company_id)
    or (status <> 'taslak' and private.has_job_relation(id))
    or added_by = (select auth.uid())
  );
create policy ilan_ekleme on public.jobs for insert to authenticated
  with check (private.owns_company(company_id) and source_type = 'platform' and not is_demo);
create policy ilan_guncelleme on public.jobs for update to authenticated
  using (private.owns_company(company_id) and not is_demo)
  with check (private.owns_company(company_id) and not is_demo);
grant select on public.jobs to authenticated;
grant insert (company_id, title, sector, city, work_type, work_mode, tasks, requirements, preferred, deadline, status, request_id)
  on public.jobs to authenticated;
grant update (title, sector, city, work_type, work_mode, tasks, requirements, preferred, deadline, status)
  on public.jobs to authenticated;

-- cvs: kendi; ekleme yalnızca save_cv_version ile; kullanıcı yalnızca etiketi değiştirir
create policy cv_okuma on public.cvs for select to authenticated
  using (owner_id = (select auth.uid()));
create policy cv_etiket on public.cvs for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
grant select on public.cvs to authenticated;
grant update (label) on public.cvs to authenticated;

-- cv_versions: kendi; işveren yalnızca kendisine gönderilen sürümü. Yazma yalnızca fonksiyonla.
create policy surum_okuma on public.cv_versions for select to authenticated
  using (owner_id = (select auth.uid()) or private.version_sent_to_me(id));
grant select on public.cv_versions to authenticated;

-- cv_files: kendi; yol kendi klasöründe
create policy dosya_okuma on public.cv_files for select to authenticated
  using (owner_id = (select auth.uid()));
create policy dosya_ekleme on public.cv_files for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and storage_path like (select auth.uid())::text || '/%'
    and private.my_role() = 'aday'
  );
create policy dosya_silme on public.cv_files for delete to authenticated
  using (owner_id = (select auth.uid()));
grant select, delete on public.cv_files to authenticated;
grant insert (owner_id, storage_path, file_name, size_bytes, mime_type) on public.cv_files to authenticated;

-- applications: aday kendi; işveren kendi ilanlarınınki. Ekleme yalnızca apply_to_job ile.
-- İşveren yalnızca aşama, sonuç ve mülakat zamanını değiştirir.
create policy basvuru_okuma on public.applications for select to authenticated
  using (candidate_id = (select auth.uid()) or private.owns_job(job_id));
create policy basvuru_isveren_guncelleme on public.applications for update to authenticated
  using (private.owns_job(job_id)) with check (private.owns_job(job_id));
grant select on public.applications to authenticated;
grant update (stage, result, interview_at) on public.applications to authenticated;

-- application_notes: yalnızca ilan sahibi
create policy not_okuma on public.application_notes for select to authenticated
  using (private.owns_application(application_id));
create policy not_ekleme on public.application_notes for insert to authenticated
  with check (private.owns_application(application_id));
create policy not_guncelleme on public.application_notes for update to authenticated
  using (private.owns_application(application_id)) with check (private.owns_application(application_id));
grant select on public.application_notes to authenticated;
grant insert (application_id, note) on public.application_notes to authenticated;
grant update (note) on public.application_notes to authenticated;

-- tracking: kendi. Aday yalnızca yayındaki ilanı, başvurusuz ve sürümsüz olarak takibe alır.
create policy takip_okuma on public.tracking for select to authenticated
  using (owner_id = (select auth.uid()));
create policy takip_ekleme on public.tracking for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and application_id is null
    and cv_version_id is null
    and status in ('kaydedildi', 'hazirlaniyor')
    and private.my_role() = 'aday'
    and private.job_is_open(job_id)
  );
create policy takip_guncelleme on public.tracking for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy takip_silme on public.tracking for delete to authenticated
  using (owner_id = (select auth.uid()) and application_id is null);
grant select, delete on public.tracking to authenticated;
grant insert (owner_id, job_id, status, note) on public.tracking to authenticated;
grant update (status, note, interview_at, archived) on public.tracking to authenticated;

-- plan_limits: giriş yapmış herkes okur
create policy limit_okuma on public.plan_limits for select to authenticated using (true);
grant select on public.plan_limits to authenticated;

-- Kredi kayıtları ve eşleştirme sonuçları: kendi; yazma yalnızca fonksiyonlarla
create policy donem_okuma on public.usage_periods for select to authenticated
  using (owner_id = (select auth.uid()));
create policy defter_okuma on public.usage_events for select to authenticated
  using (owner_id = (select auth.uid()));
create policy eslestirme_okuma on public.match_runs for select to authenticated
  using (owner_id = (select auth.uid()));
grant select on public.usage_periods, public.usage_events, public.match_runs to authenticated;

-- ---------------------------------------------------------------------------
-- 5. İş kuralı tetikleyicileri
-- ---------------------------------------------------------------------------

-- İlan: yayın kuralları, durum geçişleri, sınırlar (docs/02 bölüm 5.2–5.3; V-16)
-- Sayımlar şirketin bütün ilanlarını görmesi gereken yardımcılarla yapılır (RLS'ten bağımsız).
create or replace function private.company_job_counts(p_company_id uuid, p_except uuid)
returns table (last_day integer, published integer)
language sql stable security definer set search_path = ''
as $$
  select
    (count(*) filter (where j.created_at >= now() - interval '24 hours'))::integer,
    (count(*) filter (where j.status = 'yayinda' and j.id is distinct from p_except))::integer
  from public.jobs j where j.company_id = p_company_id
$$;

create or replace function private.job_has_applications(p_job_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.applications a where a.job_id = p_job_id) $$;

grant execute on function private.company_job_counts(uuid, uuid), private.job_has_applications(uuid) to authenticated;

-- SECURITY INVOKER: "current_user = 'authenticated'" yalnızca böyle doğru çalışır.
create or replace function private.job_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_today date := (now() at time zone 'Europe/Istanbul')::date;
  v_user boolean := current_user = 'authenticated';
  v_counts record;
begin
  select * into v_counts from private.company_job_counts(new.company_id, new.id);

  if tg_op = 'INSERT' and v_user and not new.is_demo and v_counts.last_day >= 10 then
    raise exception 'ILAN_GUNLUK_SINIR' using errcode = 'P0001';
  end if;

  if tg_op = 'UPDATE' and v_user then
    -- "İncelemede" yalnızca ekip/sistem tarafından açılır ve kapatılır (v0.9 şikâyet akışı)
    if new.status is distinct from old.status and (new.status = 'incelemede' or old.status = 'incelemede') then
      raise exception 'GECERSIZ_DURUM' using errcode = 'P0001';
    end if;
    -- Yayında → Taslak yalnızca hiç başvuru almamışsa
    if old.status = 'yayinda' and new.status = 'taslak' and private.job_has_applications(new.id) then
      raise exception 'BASVURULU_ILAN_TASLAK_OLAMAZ' using errcode = 'P0001';
    end if;
  end if;

  if new.status = 'yayinda' then
    -- Son tarih bugünden önce olamaz (yayına alırken ve yayındayken tarih değişirse)
    if new.deadline is not null and new.deadline < v_today and not new.is_demo
       and (tg_op = 'INSERT' or old.status <> 'yayinda' or new.deadline is distinct from old.deadline) then
      raise exception 'SON_TARIH_GECMIS' using errcode = 'P0001';
    end if;
    if tg_op = 'INSERT' or old.status <> 'yayinda' then
      if not new.is_demo and v_counts.published >= 20 then
        raise exception 'YAYIN_SINIRI' using errcode = 'P0001';
      end if;
      new.first_published_at := coalesce(new.first_published_at, now());
    end if;
  end if;
  return new;
end;
$$;

create trigger jobs_kurallar before insert or update on public.jobs
  for each row execute function private.job_rules();

-- Takip: platform başvurusunda durumu işveren yönetir; aday elle yalnızca
-- "Kaydedildi" ve "Hazırlanıyor" arasında geçer (dış başvuru akışı v0.5).
create or replace function private.tracking_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' then
    if old.application_id is not null then
      if new.status is distinct from old.status or new.interview_at is distinct from old.interview_at then
        raise exception 'BASVURU_DURUMU_ISVERENDE' using errcode = 'P0001';
      end if;
    elsif new.status not in ('kaydedildi', 'hazirlaniyor') then
      raise exception 'GECERSIZ_DURUM' using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger tracking_kurallar before update on public.tracking
  for each row execute function private.tracking_rules();

-- Başvuru: işveren "geri çekildi" yapamaz; sonuç yalnızca "sonuçlandı"da kalır
create or replace function private.application_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' then
    if old.stage = 'geri-cekildi' or new.stage = 'geri-cekildi' then
      raise exception 'GECERSIZ_DURUM' using errcode = 'P0001';
    end if;
  end if;
  if new.stage <> 'sonuclandi' then
    new.result := null;
  end if;
  return new;
end;
$$;

create trigger applications_kurallar before update on public.applications
  for each row execute function private.application_rules();

-- Aşama eşitleme: işverenin aşaması adayın takibine yansır (S-33)
create or replace function private.sync_tracking_from_application()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.tracking t
  set status = case new.stage
                 when 'mulakat' then 'mulakat'::public.track_status
                 when 'sonuclandi' then 'sonuclandi'::public.track_status
                 else 'basvuruldu'::public.track_status
               end,
      interview_at = new.interview_at
  where t.application_id = new.id;
  return new;
end;
$$;

create trigger applications_takibe_yansit after update of stage, interview_at on public.applications
  for each row when (old.stage is distinct from new.stage or old.interview_at is distinct from new.interview_at)
  execute function private.sync_tracking_from_application();

-- ---------------------------------------------------------------------------
-- 6. Kredi yardımcıları (docs/03 bölüm 6)
-- ---------------------------------------------------------------------------

-- Aktif dönemi döndürür; dönem bittiyse ilk istekte yenisini açar. Dönem yoksa null.
create or replace function private.current_period(p_owner uuid)
returns public.usage_periods
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.usage_periods;
begin
  select * into v from public.usage_periods p
  where p.owner_id = p_owner order by p.starts_at desc limit 1;
  if not found then
    return null;
  end if;
  if v.ends_at <= now() then
    insert into public.usage_periods (owner_id, plan, starts_at, ends_at, source)
    values (
      p_owner,
      coalesce(v.next_plan, v.plan),
      now(),
      now() + interval '1 month',
      case coalesce(v.next_plan, v.plan) when 'ucretsiz' then 'ucretsiz'::public.period_source else v.source end
    )
    returning * into v;
  end if;
  return v;
end;
$$;

-- Kalan hak = limit − (doğrudan + kesinleşmiş + henüz iade edilmemiş açık ayırmalar)
create or replace function private.remaining(p_period public.usage_periods, p_feature public.credit_feature)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(0,
    coalesce((select l.monthly_limit from public.plan_limits l where l.plan = p_period.plan and l.feature = p_feature), 0)
    - (
      select count(*) from public.usage_events e
      where e.period_id = p_period.id and e.feature = p_feature
        and (
          e.kind in ('dogrudan', 'kesinlesti')
          or (e.kind = 'ayrildi' and not exists (
                select 1 from public.usage_events x
                where x.owner_id = e.owner_id and x.feature = e.feature and x.request_id = e.request_id
                  and x.kind in ('kesinlesti', 'iade')))
        )
    )::integer
  )
$$;

-- Kullanıcı başına kilit: aynı kullanıcının eşzamanlı hak harcayan istekleri sıraya girer
create or replace function private.lock_user(p_owner uuid)
returns void
language sql
security definer
set search_path = ''
as $$ select 1 from public.profiles where id = p_owner for update $$;

create or replace function private.require_candidate()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'GIRIS_GEREKLI' using errcode = 'P0001';
  end if;
  if (select role from public.profiles where id = v_uid) is distinct from 'aday' then
    raise exception 'YETKI_YOK' using errcode = 'P0001';
  end if;
  return v_uid;
end;
$$;

-- ---------------------------------------------------------------------------
-- 7. İşlemler (Data API'de rpc olarak çağrılır)
-- ---------------------------------------------------------------------------

-- S-05 · Plan seç. Dönem korunur: yükseltme hemen, düşürme dönem sonunda (K-14).
create or replace function public.choose_plan(p_plan public.plan_id)
returns public.usage_periods
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_candidate();
  v public.usage_periods;
begin
  perform private.lock_user(v_uid);
  v := private.current_period(v_uid);

  if v.id is null then
    insert into public.usage_periods (owner_id, plan, starts_at, ends_at, source)
    values (v_uid, p_plan, now(), now() + interval '1 month',
            case p_plan when 'ucretsiz' then 'ucretsiz'::public.period_source else 'demo'::public.period_source end)
    returning * into v;
  elsif p_plan = v.plan then
    update public.usage_periods set next_plan = null where id = v.id returning * into v;
  elsif p_plan = 'pro' then
    update public.usage_periods set plan = 'pro', next_plan = null, source = 'demo' where id = v.id returning * into v;
  else
    update public.usage_periods set next_plan = 'ucretsiz' where id = v.id returning * into v;
  end if;
  return v;
end;
$$;

-- S-06 · Kalan haklar (özellik başına). Dönem bittiyse yeni dönemi açar.
create or replace function public.remaining_usage()
returns table (
  feature public.credit_feature,
  monthly_limit integer,
  used integer,
  remaining integer,
  plan public.plan_id,
  next_plan public.plan_id,
  period_start timestamptz,
  period_end timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_candidate();
  v public.usage_periods;
begin
  v := private.current_period(v_uid);
  if v.id is null then
    return;
  end if;
  return query
    select l.feature, l.monthly_limit,
           l.monthly_limit - private.remaining(v, l.feature),
           private.remaining(v, l.feature),
           v.plan, v.next_plan, v.starts_at, v.ends_at
    from public.plan_limits l
    where l.plan = v.plan
    order by l.feature;
end;
$$;

-- S-31 · Eşleştirme sonucunu kaydet ve 1 hak düş (doğrudan düşüm).
-- Sonuç sunucuda önceden hesaplanır; aynı istek kimliği ikinci kez gelirse önceki sonuç döner.
create or replace function public.record_match_run(
  p_request_id uuid,
  p_cv_version_id uuid,
  p_preferences jsonb,
  p_results jsonb
)
returns public.match_runs
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_candidate();
  v_period public.usage_periods;
  v_run public.match_runs;
begin
  select * into v_run from public.match_runs where owner_id = v_uid and request_id = p_request_id;
  if found then
    return v_run;
  end if;

  perform private.lock_user(v_uid);

  -- Kilitten sonra yeniden bak: aynı istek başka sekmeden az önce işlenmiş olabilir
  select * into v_run from public.match_runs where owner_id = v_uid and request_id = p_request_id;
  if found then
    return v_run;
  end if;

  v_period := private.current_period(v_uid);
  if v_period.id is null then
    raise exception 'PLAN_YOK' using errcode = 'P0001';
  end if;
  if private.remaining(v_period, 'eslestirme') <= 0 then
    raise exception 'KOTA_BITTI' using errcode = 'P0001',
      hint = to_char(v_period.ends_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  end if;
  if p_cv_version_id is not null
     and not exists (select 1 from public.cv_versions v where v.id = p_cv_version_id and v.owner_id = v_uid) then
    raise exception 'SURUM_BULUNAMADI' using errcode = 'P0001';
  end if;
  if jsonb_typeof(p_results) <> 'array' or jsonb_typeof(p_preferences) <> 'object' then
    raise exception 'GECERSIZ_GIRDI' using errcode = 'P0001';
  end if;

  insert into public.match_runs (owner_id, request_id, cv_version_id, preferences, results)
  values (v_uid, p_request_id, p_cv_version_id, p_preferences, p_results)
  returning * into v_run;

  insert into public.usage_events (owner_id, period_id, feature, request_id, kind, ref_id)
  values (v_uid, v_period.id, 'eslestirme', p_request_id, 'dogrudan', v_run.id);

  return v_run;
end;
$$;

-- S-10 / S-14 · CV sürümü kaydet. Her kayıt yeni ve değişmez bir sürümdür.
-- p_cv_id verilirse o CV'ye; p_job_id verilirse o ilana özel CV'ye (yoksa açılır);
-- ikisi de boşsa ana CV'ye (yoksa açılır) yazılır. Aynı istek kimliği yeni sürüm açmaz.
create or replace function public.save_cv_version(
  p_content jsonb,
  p_request_id uuid,
  p_reason public.cv_version_reason default 'form',
  p_cv_id uuid default null,
  p_job_id uuid default null,
  p_label text default null
)
returns public.cv_versions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_candidate();
  v_cv public.cvs;
  v_version public.cv_versions;
  v_job public.jobs;
  v_main_latest uuid;
  v_label text := nullif(btrim(coalesce(p_label, '')), '');
begin
  select * into v_version from public.cv_versions where owner_id = v_uid and request_id = p_request_id;
  if found then
    return v_version;
  end if;

  -- İçerik için en az kural; ayrıntılı alan kuralları uygulamada (src/lib/cv.ts)
  if jsonb_typeof(p_content) <> 'object'
     or char_length(btrim(coalesce(p_content #>> '{personal,fullName}', ''))) < 2
     or position('@' in coalesce(p_content #>> '{personal,email}', '')) = 0
     or pg_column_size(p_content) > 200000 then
    raise exception 'GECERSIZ_CV' using errcode = 'P0001';
  end if;
  if v_label is not null and char_length(v_label) > 80 then
    raise exception 'GECERSIZ_GIRDI' using errcode = 'P0001';
  end if;

  perform private.lock_user(v_uid);

  select * into v_version from public.cv_versions where owner_id = v_uid and request_id = p_request_id;
  if found then
    return v_version;
  end if;

  if p_cv_id is not null then
    select * into v_cv from public.cvs where id = p_cv_id and owner_id = v_uid for update;
    if not found then
      raise exception 'CV_BULUNAMADI' using errcode = 'P0001';
    end if;
  elsif p_job_id is not null then
    select * into v_cv from public.cvs where owner_id = v_uid and job_id = p_job_id for update;
    if not found then
      select * into v_job from public.jobs j
      where j.id = p_job_id
        and (j.status = 'yayinda'
             or exists (select 1 from public.tracking t where t.job_id = j.id and t.owner_id = v_uid));
      if not found then
        raise exception 'ILAN_BULUNAMADI' using errcode = 'P0001';
      end if;
      select v.id into v_main_latest from public.cvs c
        join public.cv_versions v on v.cv_id = c.id and v.version_no = c.latest_version
        where c.owner_id = v_uid and c.is_main;
      insert into public.cvs (owner_id, label, is_main, job_id, source_version_id)
      values (v_uid, coalesce(v_label, left(v_job.title, 70) || ' CV'), false, p_job_id, v_main_latest)
      returning * into v_cv;
      -- Hazırlama başlayınca takip "Hazırlanıyor" olur (docs/02 bölüm 6)
      insert into public.tracking (owner_id, job_id, status)
      values (v_uid, p_job_id, 'hazirlaniyor')
      on conflict (owner_id, job_id) do update
        set status = 'hazirlaniyor'
        where public.tracking.status = 'kaydedildi';
    end if;
  else
    select * into v_cv from public.cvs where owner_id = v_uid and is_main for update;
    if not found then
      insert into public.cvs (owner_id, label, is_main) values (v_uid, coalesce(v_label, 'Ana CV'), true)
      returning * into v_cv;
    end if;
  end if;

  update public.cvs set latest_version = latest_version + 1 where id = v_cv.id returning * into v_cv;

  insert into public.cv_versions (cv_id, owner_id, version_no, label, content, reason, request_id)
  values (v_cv.id, v_uid, v_cv.latest_version, v_cv.label, p_content, p_reason, p_request_id)
  returning * into v_version;

  return v_version;
end;
$$;

-- S-32 · Platform başvurusu. Tek işlemde: başvuru (ilan kopyasıyla) + takip "Başvuruldu" ve sürüm kilidi.
create or replace function public.apply_to_job(
  p_job_id uuid,
  p_cv_version_id uuid,
  p_request_id uuid,
  p_cover_letter text default null
)
returns public.applications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := private.require_candidate();
  v_app public.applications;
  v_job public.jobs;
  v_company public.companies;
  v_reasons text[];
  v_letter text := nullif(btrim(coalesce(p_cover_letter, '')), '');
begin
  select * into v_app from public.applications where candidate_id = v_uid and request_id = p_request_id;
  if found then
    return v_app;
  end if;

  perform private.lock_user(v_uid);

  select * into v_app from public.applications where candidate_id = v_uid and request_id = p_request_id;
  if found then
    return v_app;
  end if;

  select * into v_job from public.jobs where id = p_job_id for share;
  if not found or (v_job.status not in ('yayinda', 'kapali', 'incelemede')) then
    raise exception 'ILAN_BULUNAMADI' using errcode = 'P0001';
  end if;
  if v_job.status <> 'yayinda' or v_job.apply_method <> 'platform'
     or (v_job.deadline is not null and v_job.deadline < (now() at time zone 'Europe/Istanbul')::date) then
    raise exception 'ILAN_KAPALI' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.cv_versions v where v.id = p_cv_version_id and v.owner_id = v_uid) then
    raise exception 'SURUM_BULUNAMADI' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.applications a where a.job_id = p_job_id and a.candidate_id = v_uid) then
    raise exception 'ZATEN_BASVURDUN' using errcode = 'P0001';
  end if;
  if v_letter is not null and char_length(v_letter) > 3000 then
    raise exception 'GECERSIZ_GIRDI' using errcode = 'P0001';
  end if;

  select * into v_company from public.companies where id = v_job.company_id;

  -- Gerekçe: bu ilan son eşleştirmede varsa oradaki gerekçeler
  select array(select jsonb_array_elements_text(r -> 'reasons')) into v_reasons
  from public.match_runs m, jsonb_array_elements(m.results) r
  where m.owner_id = v_uid and r ->> 'jobId' = p_job_id::text
  order by m.created_at desc
  limit 1;

  insert into public.applications (job_id, candidate_id, cv_version_id, cover_letter, reasons, job_snapshot, request_id)
  values (
    p_job_id, v_uid, p_cv_version_id, v_letter, coalesce(v_reasons, '{}'),
    jsonb_build_object(
      'title', v_job.title, 'companyName', v_company.name, 'sector', v_job.sector, 'city', v_job.city,
      'workType', v_job.work_type, 'workMode', v_job.work_mode,
      'tasks', to_jsonb(v_job.tasks), 'requirements', to_jsonb(v_job.requirements),
      'preferred', to_jsonb(v_job.preferred), 'deadline', v_job.deadline, 'capturedAt', now()
    ),
    p_request_id
  )
  returning * into v_app;

  insert into public.tracking (owner_id, job_id, status, cv_version_id, application_id)
  values (v_uid, p_job_id, 'basvuruldu', p_cv_version_id, v_app.id)
  on conflict (owner_id, job_id) do update
    set status = 'basvuruldu', cv_version_id = excluded.cv_version_id,
        application_id = excluded.application_id, archived = false;

  return v_app;
end;
$$;

grant execute on function
  public.choose_plan(public.plan_id),
  public.remaining_usage(),
  public.record_match_run(uuid, uuid, jsonb, jsonb),
  public.save_cv_version(jsonb, uuid, public.cv_version_reason, uuid, uuid, text),
  public.apply_to_job(uuid, uuid, uuid, text)
to authenticated;

-- ---------------------------------------------------------------------------
-- 8. private şemasındaki fonksiyonlar: yalnızca politikaların ve tetikleyicilerin
--    ihtiyaç duyduğu yardımcılar giriş yapmış kullanıcıya açık
-- ---------------------------------------------------------------------------
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function
  private.my_role(), private.owns_company(uuid), private.owns_job(uuid), private.owns_application(uuid),
  private.has_job_relation(uuid), private.applied_to_my_job(uuid), private.version_sent_to_me(uuid),
  private.job_is_open(uuid), private.company_job_counts(uuid, uuid), private.job_has_applications(uuid)
to authenticated;
