-- =====================================================================
-- TrackPath - skema database v0.1 (draf)
-- Target: Supabase (PostgreSQL 15+). Letakkan di database/ sebagai migrasi.
--
-- Perbedaan utama dari spesifikasi awal (MySQL):
--   1. Nilai rapor memakai FORMAT PANJANG (subjects + grades), bukan satu
--      kolom per mapel. Kurikulum Merdeka fase F: siswa memilih kelompok
--      mapel, jadi tidak semua siswa punya nilai semua mapel.
--   2. users -> auth.users (Supabase Auth) + public.profiles.
--   3. recommendations_log dipecah per pipeline (satu baris per analisis),
--      karena tiap pipeline dijalankan di waktu berbeda di UI.
--   4. Level skill memakai skala 0-100 (mengikuti frontend saat ini).
--      Mockup laporan memakai 1-5; konversi dilakukan di tampilan.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Ekstensi opsional (pgvector untuk embedding skill)
-- ---------------------------------------------------------------------
-- Kolom skills.embedding hanya dibuat jika pgvector tersedia.

-- ---------------------------------------------------------------------
-- 1. Tipe enum
-- ---------------------------------------------------------------------
create type public.user_role       as enum ('student', 'counselor', 'admin');
create type public.approval_status as enum ('pending', 'approved', 'rejected');
create type public.data_provenance as enum ('SYNTHETIC', 'REAL_AUTHORIZED');
create type public.subject_group   as enum ('umum', 'mipa', 'ips', 'bahasa', 'vokasi');
create type public.admission_route as enum ('SNBP', 'SNBT', 'MANDIRI');
create type public.pipeline_kind   as enum ('study_program', 'university', 'skill_gap');
create type public.skill_kind      as enum ('hard', 'soft');

-- Schema privat untuk fungsi bantu (tidak diekspos sebagai API Supabase).
create schema if not exists private;

-- ---------------------------------------------------------------------
-- 2. Sekolah dan akun
-- ---------------------------------------------------------------------
create table public.schools (
  id                uuid primary key default gen_random_uuid(),
  npsn              text not null unique,
  name              text not null,
  province          text,
  city              text,
  official_email    text,
  verification_code text,                 -- rahasia: tidak dapat dibaca klien
  created_at        timestamptz not null default now()
);

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  role         public.user_role not null default 'student',
  full_name    text not null,
  school_id    uuid references public.schools (id),
  is_active    boolean not null default true,
  consented_at timestamptz not null,       -- persetujuan penggunaan data
  created_at   timestamptz not null default now()
);
create index profiles_school_idx on public.profiles (school_id);

-- ---------------------------------------------------------------------
-- 3. Referensi: karier, skill, kurikulum, program studi, universitas
-- ---------------------------------------------------------------------
create table public.careers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  description text
);

create table public.skills (
  id      uuid primary key default gen_random_uuid(),
  name    text not null unique,
  kind    public.skill_kind not null default 'hard',
  aliases text[] not null default '{}'
);

do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'vector') then
    create extension if not exists vector;
    alter table public.skills add column if not exists embedding vector(384);
  end if;
end $$;

-- T(s): level skill yang dibutuhkan per karier, diturunkan dari lowongan.
create table public.career_skill_requirements (
  career_id      uuid not null references public.careers (id) on delete cascade,
  skill_id       uuid not null references public.skills (id)  on delete cascade,
  required_level smallint not null check (required_level between 0 and 100),
  demand_share   numeric(5,2) check (demand_share between 0 and 100), -- % lowongan yang menyebut skill
  primary key (career_id, skill_id)
);

create table public.subjects (
  id            smallint generated always as identity primary key,
  code          text not null unique,
  name          text not null unique,
  subject_group public.subject_group not null,
  is_core       boolean not null default false   -- wajib bagi semua siswa
);

create table public.program_clusters (
  id   smallint generated always as identity primary key,
  code text not null unique,
  name text not null
);

create table public.study_programs (
  id         integer generated always as identity primary key,
  name       text not null unique,
  cluster_id smallint not null references public.program_clusters (id)
);

create table public.universities (
  id       integer generated always as identity primary key,
  name     text not null unique,
  abbr     text,
  city     text,
  province text
);

create table public.university_programs (
  id               integer generated always as identity primary key,
  university_id    integer not null references public.universities (id)   on delete cascade,
  study_program_id integer not null references public.study_programs (id) on delete cascade,
  quota_snbp       integer check (quota_snbp >= 0),
  quota_snbt       integer check (quota_snbt >= 0),
  quota_year       smallint,
  unique (university_id, study_program_id)
);

-- ---------------------------------------------------------------------
-- 4. Siswa, Guru BK, nilai, kegiatan
-- ---------------------------------------------------------------------
create table public.students (
  id                 uuid primary key references public.profiles (id) on delete cascade,
  nisn               text unique,
  class_name         text,                                   -- contoh: 'XII IPA 1'
  grade_level        smallint check (grade_level in (10, 11, 12)),
  academic_interests text[] not null default '{}',
  career_target_id   uuid references public.careers (id),
  updated_at         timestamptz not null default now()
);

create table public.counselors (
  id               uuid primary key references public.profiles (id) on delete cascade,
  nip_nuptk        text,
  position         text,
  phone            text,
  status           public.approval_status not null default 'pending',
  reviewed_by      uuid references public.profiles (id),
  reviewed_at      timestamptz,
  rejection_reason text,
  created_at       timestamptz not null default now()
);

-- Semester: 1=X ganjil, 2=X genap, 3=XI ganjil, 4=XI genap, 5=XII ganjil.
create table public.grades (
  student_id uuid     not null references public.students (id) on delete cascade,
  semester   smallint not null check (semester between 1 and 5),
  subject_id smallint not null references public.subjects (id),
  score      numeric(5,2) not null check (score between 0 and 100),
  provenance public.data_provenance not null default 'SYNTHETIC',
  updated_by uuid,
  updated_at timestamptz not null default now(),
  primary key (student_id, semester, subject_id)
);

create table public.grade_change_log (
  id         bigint generated always as identity primary key,
  student_id uuid     not null,
  semester   smallint not null,
  subject_id smallint not null,
  old_score  numeric(5,2),
  new_score  numeric(5,2),
  changed_by uuid,
  changed_at timestamptz not null default now()
);
create index grade_change_log_student_idx on public.grade_change_log (student_id, changed_at desc);

create table public.student_activities (
  id          bigint generated always as identity primary key,
  student_id  uuid not null references public.students (id) on delete cascade,
  name        text not null,
  category    text,
  role        text,
  period      text,
  description text,
  created_at  timestamptz not null default now()
);
create index student_activities_student_idx on public.student_activities (student_id);

-- A(s): level skill siswa (self-assessment).
create table public.student_skill_levels (
  student_id    uuid not null references public.students (id) on delete cascade,
  skill_id      uuid not null references public.skills (id)   on delete cascade,
  current_level smallint not null check (current_level between 0 and 100),
  assessed_at   timestamptz not null default now(),
  primary key (student_id, skill_id)
);

create table public.counseling_notes (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.students (id)   on delete cascade,
  counselor_id uuid not null references public.counselors (id),
  note         text not null check (length(btrim(note)) > 0),
  created_at   timestamptz not null default now()
);
create index counseling_notes_student_idx on public.counseling_notes (student_id, created_at desc);

-- ---------------------------------------------------------------------
-- 5. Data untuk ML (hanya dapat diakses backend / service role)
-- ---------------------------------------------------------------------
create table public.alumni_outcomes (
  id                    bigint generated always as identity primary key,
  school_id             uuid references public.schools (id),
  cohort_year           smallint not null,
  feature_vector        jsonb not null,   -- fitur nilai yang sama dengan siswa
  elective_groups       public.subject_group[] not null default '{}',
  extracurricular_score numeric(5,2),
  university_program_id integer not null references public.university_programs (id),
  route                 public.admission_route not null,
  provenance            public.data_provenance not null default 'SYNTHETIC'
);
create index alumni_outcomes_program_idx on public.alumni_outcomes (university_program_id);

create table public.lmi_job_postings (
  id               bigint generated always as identity primary key,
  career_id        uuid references public.careers (id),
  occupation_title text not null,
  source           text not null,
  source_license   text,
  raw_description  text,
  extracted_skills jsonb,
  scraped_at       timestamptz not null default now()
);

-- Hasil analisis: satu baris per eksekusi pipeline.
create table public.recommendation_runs (
  id             uuid primary key default gen_random_uuid(),
  student_id     uuid not null references public.students (id) on delete cascade,
  pipeline       public.pipeline_kind not null,
  result         jsonb not null,
  input_snapshot jsonb,
  model_version  text not null,
  provenance     public.data_provenance not null default 'SYNTHETIC',
  created_at     timestamptz not null default now()
);
create index recommendation_runs_lookup_idx
  on public.recommendation_runs (student_id, pipeline, created_at desc);

-- ---------------------------------------------------------------------
-- 6. Data referensi kurikulum (Kurikulum Merdeka, fase F)
--    Validasi ulang dengan struktur kurikulum sekolah sasaran.
-- ---------------------------------------------------------------------
insert into public.subjects (code, name, subject_group, is_core) values
  ('MAT',   'Matematika',                'umum', true),
  ('BIND',  'Bahasa Indonesia',          'umum', true),
  ('BING',  'Bahasa Inggris',            'umum', true),
  ('FIS',   'Fisika',                    'mipa', false),
  ('KIM',   'Kimia',                     'mipa', false),
  ('BIO',   'Biologi',                   'mipa', false),
  ('INF',   'Informatika',               'mipa', false),
  ('MATL',  'Matematika Tingkat Lanjut', 'mipa', false),
  ('EKO',   'Ekonomi',                   'ips',  false),
  ('GEO',   'Geografi',                  'ips',  false),
  ('SOS',   'Sosiologi',                 'ips',  false),
  ('ANT',   'Antropologi',               'ips',  false);

-- ---------------------------------------------------------------------
-- 7. Fungsi bantu keamanan (SECURITY DEFINER, tidak ikut RLS)
-- ---------------------------------------------------------------------
create function private.my_role() returns public.user_role
language sql stable security definer set search_path = ''
as $$ select role from public.profiles where id = auth.uid() and is_active $$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(private.my_role() = 'admin', false) $$;

create function private.is_approved_counselor() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.counselors c
    join public.profiles p on p.id = c.id
    where c.id = auth.uid() and c.status = 'approved' and p.is_active and p.role = 'counselor'
  )
$$;

-- Guru BK yang sudah disetujui, dan sekolahnya sama dengan sekolah siswa.
create function private.counselor_can_see_student(sid uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.is_approved_counselor()
     and exists (
       select 1
       from public.profiles me
       join public.profiles st on st.school_id = me.school_id
       where me.id = auth.uid() and st.id = sid and st.role = 'student'
         and me.school_id is not null
     )
$$;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;

-- Pembuatan profil otomatis saat registrasi. Peran 'admin' TIDAK PERNAH
-- diterima dari metadata klien; Guru BK selalu mulai dengan status 'pending'.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  is_counselor boolean := (meta ->> 'role') = 'counselor';
begin
  if coalesce(meta ->> 'consent', '') <> 'true' then
    raise exception 'Persetujuan penggunaan data diperlukan';
  end if;

  insert into public.profiles (id, role, full_name, school_id, consented_at)
  values (
    new.id,
    case when is_counselor then 'counselor'::public.user_role else 'student'::public.user_role end,
    coalesce(nullif(meta ->> 'full_name', ''), new.email),
    nullif(meta ->> 'school_id', '')::uuid,
    now()
  );

  if is_counselor then
    insert into public.counselors (id, nip_nuptk, position, phone)
    values (new.id, meta ->> 'nip_nuptk', meta ->> 'position', meta ->> 'phone');
  else
    insert into public.students (id, nisn, class_name, grade_level)
    values (new.id, nullif(meta ->> 'nisn', ''), meta ->> 'class_name',
            nullif(meta ->> 'grade_level', '')::smallint);
  end if;
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

create trigger students_touch before update on public.students
for each row execute function private.touch_updated_at();

-- Jejak audit perubahan nilai + penanda siapa yang mengubah.
create function private.grades_before_update() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.updated_by := auth.uid();
  new.updated_at := now();
  return new;
end $$;

create function private.grades_after_update() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.score is distinct from old.score then
    insert into public.grade_change_log
      (student_id, semester, subject_id, old_score, new_score, changed_by)
    values (old.student_id, old.semester, old.subject_id, old.score, new.score, auth.uid());
  end if;
  return new;
end $$;

create trigger grades_bu before update on public.grades
for each row execute function private.grades_before_update();
create trigger grades_au after update on public.grades
for each row execute function private.grades_after_update();

-- Persetujuan Guru BK hanya oleh admin (lewat RPC ini).
create function public.review_counselor(
  p_id uuid, p_status public.approval_status, p_reason text default null
) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Hanya admin yang dapat meninjau pengajuan' using errcode = '42501';
  end if;
  update public.counselors
     set status = p_status, reviewed_by = auth.uid(), reviewed_at = now(),
         rejection_reason = p_reason
   where id = p_id;
end $$;

-- ---------------------------------------------------------------------
-- 8. View ringkasan untuk dashboard Guru BK (mengikuti RLS pemanggil)
-- ---------------------------------------------------------------------
create view public.v_student_overview with (security_invoker = true) as
select
  s.id            as student_id,
  p.full_name,
  p.school_id,
  s.nisn,
  s.class_name,
  (select round(avg(g.score), 1) from public.grades g where g.student_id = s.id) as avg_score,
  (select count(distinct g.semester) from public.grades g where g.student_id = s.id) as semesters_filled,
  exists (
    select 1 from public.recommendation_runs r
    where r.student_id = s.id and r.pipeline = 'study_program'
  ) as analyzed
from public.students s
join public.profiles p on p.id = s.id;

-- ---------------------------------------------------------------------
-- 9. Hak akses tingkat kolom
--    (Supabase memberi hak penuh ke anon/authenticated secara default.)
-- ---------------------------------------------------------------------
revoke update on public.profiles from authenticated;
grant  update (full_name) on public.profiles to authenticated;

revoke update on public.students from authenticated;
grant  update (nisn, class_name, grade_level, academic_interests, career_target_id)
  on public.students to authenticated;

revoke update on public.counselors from authenticated;
grant  update (nip_nuptk, position, phone) on public.counselors to authenticated;

revoke insert, update on public.grades from authenticated;
grant  insert (student_id, semester, subject_id, score) on public.grades to authenticated;
grant  update (score) on public.grades to authenticated;

-- Sekolah: daftar sekolah boleh dibaca publik, kode verifikasi tidak.
revoke all on public.schools from anon, authenticated;
grant  select (id, npsn, name, province, city) on public.schools to anon, authenticated;

-- Tabel yang hanya ditulis backend.
revoke insert, update, delete on public.grade_change_log, public.recommendation_runs
  from anon, authenticated;
revoke all on public.alumni_outcomes, public.lmi_job_postings from anon, authenticated;

-- Fungsi.
revoke all on schema private from public;
grant  usage on schema private to authenticated;
revoke execute on all functions in schema private from public;
grant  execute on function
  private.my_role(), private.is_admin(), private.is_approved_counselor(),
  private.counselor_can_see_student(uuid)
  to authenticated;
revoke execute on function public.review_counselor(uuid, public.approval_status, text)
  from public, anon;
grant  execute on function public.review_counselor(uuid, public.approval_status, text)
  to authenticated;

-- ---------------------------------------------------------------------
-- 10. Row Level Security
-- ---------------------------------------------------------------------
alter table public.schools                   enable row level security;
alter table public.profiles                  enable row level security;
alter table public.careers                   enable row level security;
alter table public.skills                    enable row level security;
alter table public.career_skill_requirements enable row level security;
alter table public.subjects                  enable row level security;
alter table public.program_clusters          enable row level security;
alter table public.study_programs            enable row level security;
alter table public.universities              enable row level security;
alter table public.university_programs       enable row level security;
alter table public.students                  enable row level security;
alter table public.counselors                enable row level security;
alter table public.grades                    enable row level security;
alter table public.grade_change_log          enable row level security;
alter table public.student_activities        enable row level security;
alter table public.student_skill_levels      enable row level security;
alter table public.counseling_notes          enable row level security;
alter table public.alumni_outcomes           enable row level security;  -- tanpa policy = hanya service role
alter table public.lmi_job_postings          enable row level security;  -- tanpa policy = hanya service role
alter table public.recommendation_runs       enable row level security;

-- Referensi: dibaca semua pengguna yang login.
create policy schools_read  on public.schools  for select to anon, authenticated using (true);
create policy careers_read  on public.careers  for select to authenticated using (true);
create policy skills_read   on public.skills   for select to authenticated using (true);
create policy csr_read      on public.career_skill_requirements for select to authenticated using (true);
create policy subjects_read on public.subjects for select to authenticated using (true);
create policy clusters_read on public.program_clusters    for select to authenticated using (true);
create policy programs_read on public.study_programs      for select to authenticated using (true);
create policy univ_read     on public.universities        for select to authenticated using (true);
create policy univprog_read on public.university_programs for select to authenticated using (true);

-- profiles
create policy profiles_select_own   on public.profiles for select to authenticated
  using (id = auth.uid());
create policy profiles_select_scope on public.profiles for select to authenticated
  using (private.counselor_can_see_student(id));
create policy profiles_select_admin on public.profiles for select to authenticated
  using (private.is_admin());
create policy profiles_update_own   on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- students
create policy students_select_own   on public.students for select to authenticated
  using (id = auth.uid());
create policy students_select_scope on public.students for select to authenticated
  using (private.counselor_can_see_student(id));
create policy students_update_own   on public.students for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- counselors
create policy counselors_select_own   on public.counselors for select to authenticated
  using (id = auth.uid());
create policy counselors_select_admin on public.counselors for select to authenticated
  using (private.is_admin());
create policy counselors_update_own   on public.counselors for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- grades: siswa kelola nilainya sendiri; Guru BK hanya boleh mengoreksi (update).
create policy grades_select_own   on public.grades for select to authenticated
  using (student_id = auth.uid());
create policy grades_select_scope on public.grades for select to authenticated
  using (private.counselor_can_see_student(student_id));
create policy grades_insert_own   on public.grades for insert to authenticated
  with check (student_id = auth.uid());
create policy grades_update_own   on public.grades for update to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy grades_update_scope on public.grades for update to authenticated
  using (private.counselor_can_see_student(student_id))
  with check (private.counselor_can_see_student(student_id));
create policy grades_delete_own   on public.grades for delete to authenticated
  using (student_id = auth.uid());

-- jejak audit nilai (hanya baca)
create policy gcl_select_own   on public.grade_change_log for select to authenticated
  using (student_id = auth.uid());
create policy gcl_select_scope on public.grade_change_log for select to authenticated
  using (private.counselor_can_see_student(student_id));

-- kegiatan ekstrakurikuler
create policy act_select_own   on public.student_activities for select to authenticated
  using (student_id = auth.uid());
create policy act_select_scope on public.student_activities for select to authenticated
  using (private.counselor_can_see_student(student_id));
create policy act_write_own    on public.student_activities for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());

-- level skill siswa
create policy ssl_select_own   on public.student_skill_levels for select to authenticated
  using (student_id = auth.uid());
create policy ssl_select_scope on public.student_skill_levels for select to authenticated
  using (private.counselor_can_see_student(student_id));
create policy ssl_write_own    on public.student_skill_levels for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());

-- hasil analisis (ditulis backend dengan service role)
create policy rr_select_own   on public.recommendation_runs for select to authenticated
  using (student_id = auth.uid());
create policy rr_select_scope on public.recommendation_runs for select to authenticated
  using (private.counselor_can_see_student(student_id));

-- catatan bimbingan: khusus Guru BK terverifikasi di sekolah yang sama.
-- Tidak ada policy update/delete sehingga catatan tidak dapat diubah.
create policy notes_select_scope on public.counseling_notes for select to authenticated
  using (private.counselor_can_see_student(student_id));
create policy notes_insert_scope on public.counseling_notes for insert to authenticated
  with check (counselor_id = auth.uid() and private.counselor_can_see_student(student_id));
