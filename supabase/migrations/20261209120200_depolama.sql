-- ProofCV · Migration 3 · Depolama (v0.2)
-- cv-files: özel alan. Yolun ilk klasörü kullanıcı kimliği; yalnızca PDF; en fazla 5 MB (docs/03 bölüm 5.3).
-- Dosyanın bilgisi public.cv_files tablosunda; ikisi birlikte yazılır, biri başarısızsa diğeri temizlenir.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cv-files', 'cv-files', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "cv-files: sahip yukler" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'cv-files'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and lower(storage.extension(name)) = 'pdf'
    and private.my_role() = 'aday'
  );

create policy "cv-files: sahip okur" on storage.objects for select to authenticated
  using (bucket_id = 'cv-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "cv-files: sahip siler" on storage.objects for delete to authenticated
  using (bucket_id = 'cv-files' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Güncelleme (üzerine yazma) yok: her yükleme yeni bir yol alır.
