-- ProofCV · Migration 1 · Temel şema (v0.2)
-- Değer listeleri, 14 tablo, indeksler ve satır içi kurallar.
-- Yetki (RLS, sütun izinleri) ve işlemler migration 2'de; depolama migration 3'te.
-- Kural: uygulanmış migration düzenlenmez, değişiklik yeni migration'dır (docs/03 bölüm 10).

create extension if not exists pgcrypto with schema extensions;

-- Yalnızca fonksiyonların kullandığı yardımcılar için; Data API'ye açılmaz.
create schema if not exists private;
revoke all on schema private from public;

-- ---------------------------------------------------------------------------
-- Değer listeleri (docs/03 bölüm 4.4)
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('aday', 'isveren');
create type public.work_type as enum ('staj', 'tam-zamanli', 'yari-zamanli');
create type public.work_mode as enum ('yerinde', 'hibrit', 'uzaktan');
create type public.job_status as enum ('taslak', 'yayinda', 'incelemede', 'kapali');
create type public.job_source as enum ('platform', 'dis-manuel', 'dis-otomatik');
create type public.apply_method as enum ('platform', 'dis-baglanti');
create type public.track_status as enum ('kaydedildi', 'hazirlaniyor', 'basvuruldu', 'mulakat', 'sonuclandi');
create type public.application_stage as enum ('yeni', 'incelemede', 'mulakat', 'sonuclandi', 'geri-cekildi');
create type public.application_result as enum ('olumlu', 'olumsuz');
create type public.plan_id as enum ('ucretsiz', 'pro');
create type public.credit_feature as enum ('eslestirme', 'cv-analizi', 'fix-onerisi', 'ilana-ozel-cv', 'on-yazi');
create type public.usage_kind as enum ('dogrudan', 'ayrildi', 'kesinlesti', 'iade');
create type public.file_status as enum ('bekliyor', 'isleniyor', 'islendi', 'hata');
create type public.search_status as enum ('aktif', 'bakiniyor', 'henuz-degil');
create type public.cv_version_reason as enum ('form', 'yukleme', 'oneri', 'geri-donus', 'ilana-ozel');
create type public.period_source as enum ('ucretsiz', 'demo', 'odeme');

-- ---------------------------------------------------------------------------
-- Ortak tetikleyici: güncelleme zamanı
-- ---------------------------------------------------------------------------
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Hesap
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null,
  full_name text not null check (char_length(btrim(full_name)) between 2 and 80),
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Her hesabın rolü ve adı. Kayıt tetikleyicisi oluşturur; kullanıcı yalnızca adını değiştirir.';

create table public.candidate_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  search_status public.search_status,
  target_role text check (target_role is null or char_length(btrim(target_role)) between 2 and 80),
  city text check (city is null or char_length(city) <= 60),
  work_types public.work_type[] not null default '{}',
  remote_ok boolean not null default false,
  goals text[] not null default '{}'
    check (goals <@ array['ilan-bulmak', 'cv-guclendirmek', 'basvuru-duzeni', 'mulakat-hazirlik']::text[]),
  onboarding_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Bitti işareti ancak bütün cevaplar varken konabilir
  constraint candidate_profiles_tamam check (
    not onboarding_done or (
      search_status is not null and target_role is not null and city is not null
      and cardinality(work_types) >= 1 and cardinality(goals) >= 1
    )
  )
);
comment on table public.candidate_profiles is 'Adayın kısa soru cevapları (6 alan). Eşleştirme bunlarla süzer.';

-- ---------------------------------------------------------------------------
-- Şirket ve ilan
-- ---------------------------------------------------------------------------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique references public.profiles (id) on delete set null,
  name text not null check (char_length(btrim(name)) between 2 and 100),
  sector text not null check (char_length(btrim(sector)) between 2 and 60),
  city text not null check (char_length(btrim(city)) between 2 and 60),
  about text check (about is null or char_length(about) <= 300),
  website text check (website is null or website ~ '^https://[^\s]+\.[^\s]+$'),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint companies_sahip check (is_demo or owner_id is not null)
);
comment on table public.companies is 'Bir işveren = bir şirket (K-10). Örnek şirketlerin sahibi yoktur.';

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id),
  title text not null check (char_length(btrim(title)) between 2 and 120),
  sector text not null check (char_length(btrim(sector)) between 2 and 60),
  city text not null check (char_length(btrim(city)) between 2 and 60),
  work_type public.work_type not null,
  work_mode public.work_mode not null,
  tasks text[] not null default '{}' check (cardinality(tasks) <= 15),
  requirements text[] not null default '{}' check (cardinality(requirements) <= 15),
  preferred text[] not null default '{}' check (cardinality(preferred) <= 15),
  deadline date,
  apply_method public.apply_method not null default 'platform',
  source_type public.job_source not null default 'platform',
  source_url text,
  external_id text,
  added_by uuid references public.profiles (id),
  status public.job_status not null default 'taslak',
  is_demo boolean not null default false,
  request_id uuid,
  first_published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Yayın kuralı: en az 1 görev ve 1 zorunlu şart (docs/02 bölüm 5.2)
  constraint jobs_yayin_kurali check (status <> 'yayinda' or (cardinality(tasks) >= 1 and cardinality(requirements) >= 1)),
  constraint jobs_kaynak check (source_type <> 'dis-manuel' or added_by is not null)
);
comment on table public.jobs is 'İlan. Silinmez; kapatılır. Başvurular başvuru anındaki kopyayı ayrıca saklar (K-26).';
create unique index jobs_istek_tekil on public.jobs (company_id, request_id) where request_id is not null;
create index jobs_yayinda on public.jobs (status, first_published_at desc);
create index jobs_sirket on public.jobs (company_id);

-- ---------------------------------------------------------------------------
-- CV
-- ---------------------------------------------------------------------------
create table public.cvs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 80),
  is_main boolean not null,
  job_id uuid references public.jobs (id),
  source_version_id uuid,
  latest_version integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cvs_tur check ((is_main and job_id is null) or (not is_main and job_id is not null))
);
comment on table public.cvs is 'Ana CV veya ilana özel CV. İçerik sürümlerde durur.';
create unique index cvs_tek_ana on public.cvs (owner_id) where is_main;
create unique index cvs_ilan_basina_tek on public.cvs (owner_id, job_id) where job_id is not null;

create table public.cv_versions (
  id uuid primary key default gen_random_uuid(),
  cv_id uuid not null references public.cvs (id) on delete cascade,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  version_no integer not null check (version_no >= 1),
  label text not null,
  content jsonb not null,
  reason public.cv_version_reason not null,
  source_file_id uuid,
  request_id uuid not null,
  created_at timestamptz not null default now(),
  unique (cv_id, version_no),
  unique (owner_id, request_id)
);
comment on table public.cv_versions is 'CV’nin değişmez anlık görüntüsü. Güncellenmez, silinmez; başvuru bu satırı gösterir (K-12).';
alter table public.cvs
  add constraint cvs_kaynak_surum foreign key (source_version_id) references public.cv_versions (id);

create table public.cv_files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 200),
  size_bytes integer not null check (size_bytes > 0 and size_bytes <= 5242880),
  mime_type text not null check (mime_type = 'application/pdf'),
  status public.file_status not null default 'bekliyor',
  error text,
  created_at timestamptz not null default now(),
  constraint cv_files_yol check (storage_path like owner_id::text || '/%')
);
comment on table public.cv_files is 'Yüklenen PDF’in bilgisi. Dosyanın kendisi cv-files depolama alanında. v0.2’de okunmaz.';
alter table public.cv_versions
  add constraint cv_versions_kaynak_dosya foreign key (source_file_id) references public.cv_files (id) on delete set null;

-- ---------------------------------------------------------------------------
-- Başvuru ve takip
-- ---------------------------------------------------------------------------
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id),
  candidate_id uuid not null references public.profiles (id) on delete cascade,
  cv_version_id uuid not null references public.cv_versions (id),
  cover_letter text check (cover_letter is null or char_length(cover_letter) <= 3000),
  stage public.application_stage not null default 'yeni',
  result public.application_result,
  interview_at timestamptz,
  reasons text[] not null default '{}',
  job_snapshot jsonb not null,
  request_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, candidate_id),
  unique (candidate_id, request_id),
  constraint applications_sonuc check (result is null or stage = 'sonuclandi')
);
comment on table public.applications is 'Platform başvurusu. Gönderilen sürüm ve ilan kopyası değişmez; işveren yalnızca aşama, sonuç ve mülakatı değiştirir.';
create index applications_ilan on public.applications (job_id, created_at desc);

-- İşveren notu ayrı tabloda: sütun izinleri satıra göre değişemediği için (aday da işveren de
-- "authenticated" rolündedir) not applications içinde olsaydı aday da okuyabilirdi.
create table public.application_notes (
  application_id uuid primary key references public.applications (id) on delete cascade,
  note text not null default '' check (char_length(note) <= 2000),
  updated_at timestamptz not null default now()
);
comment on table public.application_notes is 'İşverenin başvuru notu. Yalnızca ilan sahibi okur ve yazar; adaya asla gösterilmez.';

create table public.tracking (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  job_id uuid not null references public.jobs (id),
  status public.track_status not null default 'kaydedildi',
  cv_version_id uuid references public.cv_versions (id),
  application_id uuid unique references public.applications (id),
  interview_at timestamptz,
  note text check (note is null or char_length(note) <= 1000),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, job_id)
);
comment on table public.tracking is 'Adayın takip listesi. Platform başvurusunda durum işverenden eşitlenir.';

-- ---------------------------------------------------------------------------
-- Plan ve kredi (docs/03 bölüm 6)
-- ---------------------------------------------------------------------------
create table public.plan_limits (
  plan public.plan_id not null,
  feature public.credit_feature not null,
  monthly_limit integer not null check (monthly_limit >= 0),
  primary key (plan, feature)
);
comment on table public.plan_limits is 'Plan × özellik limitleri. Değerler varsayım (V-02); yalnızca migration ile değişir.';
insert into public.plan_limits (plan, feature, monthly_limit) values
  ('ucretsiz', 'eslestirme', 3), ('ucretsiz', 'cv-analizi', 3), ('ucretsiz', 'fix-onerisi', 10),
  ('ucretsiz', 'ilana-ozel-cv', 1), ('ucretsiz', 'on-yazi', 1),
  ('pro', 'eslestirme', 15), ('pro', 'cv-analizi', 20), ('pro', 'fix-onerisi', 100),
  ('pro', 'ilana-ozel-cv', 15), ('pro', 'on-yazi', 15);

create table public.usage_periods (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  plan public.plan_id not null,
  next_plan public.plan_id,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  source public.period_source not null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
comment on table public.usage_periods is 'Plan dönemi. next_plan: düşürme dönem sonunda uygulanır (K-14).';
create unique index usage_periods_baslangic on public.usage_periods (owner_id, starts_at);

create table public.usage_events (
  id bigint generated always as identity primary key,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  period_id uuid not null references public.usage_periods (id) on delete cascade,
  feature public.credit_feature not null,
  request_id uuid not null,
  kind public.usage_kind not null,
  ref_id uuid,
  created_at timestamptz not null default now(),
  unique (owner_id, feature, request_id, kind)
);
comment on table public.usage_events is 'Kredi defteri. Satırlar değişmez; kalan hak bu defterden hesaplanır.';

create table public.match_runs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  request_id uuid not null,
  cv_version_id uuid references public.cv_versions (id),
  preferences jsonb not null,
  results jsonb not null,
  relaxed jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (owner_id, request_id)
);
comment on table public.match_runs is 'Eşleştirme sonucu; hangi tercih ve CV sürümüyle üretildiğini saklar.';
create index match_runs_son on public.match_runs (owner_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Güncelleme zamanı tetikleyicileri
-- ---------------------------------------------------------------------------
create trigger profiles_touch before update on public.profiles for each row execute function private.touch_updated_at();
create trigger candidate_profiles_touch before update on public.candidate_profiles for each row execute function private.touch_updated_at();
create trigger companies_touch before update on public.companies for each row execute function private.touch_updated_at();
create trigger jobs_touch before update on public.jobs for each row execute function private.touch_updated_at();
create trigger cvs_touch before update on public.cvs for each row execute function private.touch_updated_at();
create trigger applications_touch before update on public.applications for each row execute function private.touch_updated_at();
create trigger application_notes_touch before update on public.application_notes for each row execute function private.touch_updated_at();
create trigger tracking_touch before update on public.tracking for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Değişmezlik: CV sürümü ve kredi defteri
-- ---------------------------------------------------------------------------
create or replace function private.forbid_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'DEGISMEZ: % kaydı değiştirilemez veya silinemez', tg_table_name
    using errcode = 'P0001';
end;
$$;

create trigger cv_versions_degismez before update or delete on public.cv_versions
  for each row when (pg_trigger_depth() = 0) execute function private.forbid_change();
create trigger usage_events_degismez before update or delete on public.usage_events
  for each row when (pg_trigger_depth() = 0) execute function private.forbid_change();

-- Hesap silinirken (v0.9) cascade silmenin geçebilmesi için iki tetikleyici de yalnızca
-- doğrudan komutlarda çalışır (pg_trigger_depth() = 0); cascade iç tetikleyici derinliğinde çalışır.
