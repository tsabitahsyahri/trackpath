-- Uji RLS dan hak akses TrackPath. Setiap DO block = satu transaksi terisolasi.
create schema test;

create function test.login(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', uid::text, true);
  execute 'set local role authenticated';
end $$;

create function test.anon() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', '', true);
  execute 'set local role anon';
end $$;

create function test.eq(label text, actual anyelement, expected anyelement) returns void
language plpgsql as $$
begin
  if actual is distinct from expected then
    raise exception 'FAIL: % (didapat %, diharapkan %)', label, actual, expected;
  end if;
  raise notice 'PASS: %', label;
end $$;

grant usage on schema test to anon, authenticated;
grant execute on all functions in schema test to anon, authenticated;

-- ---------- data awal (sebagai owner, melewati RLS) ----------
insert into public.schools (id, npsn, name, city, verification_code) values
  ('a0000000-0000-0000-0000-000000000001', '10000001', 'SMA Contoh A', 'Surabaya', 'KODE-A'),
  ('b0000000-0000-0000-0000-000000000002', '10000002', 'SMA Contoh B', 'Malang',   'KODE-B');

-- Registrasi lewat trigger (meniru signup Supabase Auth).
insert into auth.users (id, email, raw_user_meta_data) values
 ('11111111-1111-1111-1111-111111111111','a1@t.id','{"consent":"true","full_name":"Siswa A1","school_id":"a0000000-0000-0000-0000-000000000001","nisn":"001","grade_level":"12"}'),
 ('22222222-2222-2222-2222-222222222222','a2@t.id','{"consent":"true","full_name":"Siswa A2","school_id":"a0000000-0000-0000-0000-000000000001","nisn":"002","grade_level":"12"}'),
 ('33333333-3333-3333-3333-333333333333','b1@t.id','{"consent":"true","full_name":"Siswa B1","school_id":"b0000000-0000-0000-0000-000000000002","nisn":"003","grade_level":"12"}'),
 ('44444444-4444-4444-4444-444444444444','ca@t.id','{"consent":"true","role":"counselor","full_name":"Guru A","school_id":"a0000000-0000-0000-0000-000000000001"}'),
 ('55555555-5555-5555-5555-555555555555','ca2@t.id','{"consent":"true","role":"counselor","full_name":"Guru A2 pending","school_id":"a0000000-0000-0000-0000-000000000001"}'),
 ('66666666-6666-6666-6666-666666666666','cb@t.id','{"consent":"true","role":"counselor","full_name":"Guru B","school_id":"b0000000-0000-0000-0000-000000000002"}'),
 ('77777777-7777-7777-7777-777777777777','admin@t.id','{"consent":"true","full_name":"Admin"}'),
 ('88888888-8888-8888-8888-888888888888','evil@t.id','{"consent":"true","role":"admin","full_name":"Mencoba jadi admin"}');

update public.profiles set role = 'admin' where id = '77777777-7777-7777-7777-777777777777';
delete from public.students where id = '77777777-7777-7777-7777-777777777777';
update public.counselors set status = 'approved'
 where id in ('44444444-4444-4444-4444-444444444444','66666666-6666-6666-6666-666666666666');

insert into public.grades (student_id, semester, subject_id, score)
select s.id, sem, sub.id, 80
from (values ('11111111-1111-1111-1111-111111111111'::uuid),
             ('22222222-2222-2222-2222-222222222222'::uuid),
             ('33333333-3333-3333-3333-333333333333'::uuid)) s(id),
     generate_series(1,2) sem,
     public.subjects sub where sub.code in ('MAT','FIS');   -- 4 baris per siswa

insert into public.lmi_job_postings (occupation_title, source) values ('Data Analyst', 'uji');

-- ---------- T1 signup tanpa persetujuan ditolak ----------
do $$ declare e text; begin
  begin
    insert into auth.users (id,email,raw_user_meta_data)
    values ('99999999-9999-9999-9999-999999999999','x@t.id','{"full_name":"Tanpa consent"}');
  exception when others then e := sqlerrm; end;
  perform test.eq('T1 signup tanpa consent ditolak', e like 'Persetujuan%', true);
end $$;

-- ---------- T2 metadata role=admin tidak memberi hak admin ----------
do $$ begin
  perform test.eq('T2 metadata admin jadi student',
    (select role::text from public.profiles where id='88888888-8888-8888-8888-888888888888'), 'student');
end $$;

-- ---------- T3 siswa hanya melihat datanya sendiri ----------
do $$ begin
  perform test.login('11111111-1111-1111-1111-111111111111');
  perform test.eq('T3a siswa A1 melihat 4 nilainya', (select count(*) from public.grades)::int, 4);
  perform test.eq('T3b siswa A1 hanya melihat 1 profil', (select count(*) from public.profiles)::int, 1);
  perform test.eq('T3c siswa A1 tak melihat A2',
    (select count(*) from public.profiles where id='22222222-2222-2222-2222-222222222222')::int, 0);
end $$;

-- ---------- T4-T6 batasan tulis siswa ----------
do $$ declare e text; begin
  perform test.login('11111111-1111-1111-1111-111111111111');
  begin insert into public.grades(student_id,semester,subject_id,score)
        select '22222222-2222-2222-2222-222222222222',3,id,70 from public.subjects where code='MAT';
  exception when others then e := sqlstate; end;
  perform test.eq('T4 siswa tak bisa isi nilai siswa lain', e, '42501');

  e := null;
  begin update public.profiles set role='admin' where id='11111111-1111-1111-1111-111111111111';
  exception when others then e := sqlstate; end;
  perform test.eq('T5 siswa tak bisa ubah role sendiri', e, '42501');

  e := null;
  begin insert into public.grades(student_id,semester,subject_id,score,provenance)
        select '11111111-1111-1111-1111-111111111111',3,id,70,'REAL_AUTHORIZED' from public.subjects where code='MAT';
  exception when others then e := sqlstate; end;
  perform test.eq('T6 siswa tak bisa set provenance', e, '42501');

  e := null;
  begin insert into public.grades(student_id,semester,subject_id,score)
        select '11111111-1111-1111-1111-111111111111',3,id,101 from public.subjects where code='MAT';
  exception when others then e := sqlstate; end;
  perform test.eq('T6b nilai >100 ditolak constraint', e, '23514');

  e := null;
  begin insert into public.grades(student_id,semester,subject_id,score)
        select '11111111-1111-1111-1111-111111111111',6,id,70 from public.subjects where code='MAT';
  exception when others then e := sqlstate; end;
  perform test.eq('T6c semester 6 ditolak constraint', e, '23514');

  insert into public.grades(student_id,semester,subject_id,score)
    select '11111111-1111-1111-1111-111111111111',3,id,75 from public.subjects where code='MAT';
  perform test.eq('T6d siswa bisa isi nilai sendiri', 1, 1);
end $$;
-- (T6d dibatalkan otomatis? Tidak: DO commit. Hapus agar hitungan berikutnya stabil.)
delete from public.grades where student_id='11111111-1111-1111-1111-111111111111' and semester=3;

-- ---------- T7 Guru BK terverifikasi: hanya sekolah sendiri ----------
do $$ begin
  perform test.login('44444444-4444-4444-4444-444444444444');
  perform test.eq('T7a guru A melihat profil: dirinya + A1 + A2', (select count(*) from public.profiles)::int, 3);
  perform test.eq('T7b guru A melihat 8 nilai (A1+A2)', (select count(*) from public.grades)::int, 8);
  perform test.eq('T7c guru A tak melihat B1',
    (select count(*) from public.grades where student_id='33333333-3333-3333-3333-333333333333')::int, 0);
end $$;

-- ---------- T8 Guru BK pending tidak melihat data siswa ----------
do $$ begin
  perform test.login('55555555-5555-5555-5555-555555555555');
  perform test.eq('T8a guru pending hanya melihat profil sendiri', (select count(*) from public.profiles)::int, 1);
  perform test.eq('T8b guru pending 0 nilai', (select count(*) from public.grades)::int, 0);
end $$;

-- ---------- T9 koreksi nilai oleh guru + jejak audit ----------
do $$ declare e text; n int; begin
  perform test.login('44444444-4444-4444-4444-444444444444');
  update public.grades set score = 90
   where student_id='11111111-1111-1111-1111-111111111111' and semester=1
     and subject_id=(select id from public.subjects where code='MAT');
  get diagnostics n = row_count;
  perform test.eq('T9a guru A mengoreksi nilai A1', n, 1);

  perform test.eq('T9b jejak audit tercatat',
    (select count(*) from public.grade_change_log
      where student_id='11111111-1111-1111-1111-111111111111' and old_score=80 and new_score=90
        and changed_by='44444444-4444-4444-4444-444444444444')::int, 1);

  update public.grades set score = 10 where student_id='33333333-3333-3333-3333-333333333333';
  get diagnostics n = row_count;
  perform test.eq('T9c guru A tak bisa ubah nilai B1', n, 0);

  begin insert into public.grades(student_id,semester,subject_id,score)
        select '11111111-1111-1111-1111-111111111111',4,id,70 from public.subjects where code='MAT';
  exception when others then e := sqlstate; end;
  perform test.eq('T9d guru tak bisa menambah nilai baru', e, '42501');

  delete from public.grades where student_id='11111111-1111-1111-1111-111111111111';
  get diagnostics n = row_count;
  perform test.eq('T9e guru tak bisa menghapus nilai', n, 0);

  e := null;
  begin insert into public.grade_change_log(student_id,semester,subject_id) values (gen_random_uuid(),1,1);
  exception when others then e := sqlstate; end;
  perform test.eq('T9f klien tak bisa menulis log audit', e, '42501');
end $$;

-- ---------- T10 guru pending tak bisa menyetujui diri sendiri ----------
do $$ declare e text; begin
  perform test.login('55555555-5555-5555-5555-555555555555');
  begin update public.counselors set status='approved' where id='55555555-5555-5555-5555-555555555555';
  exception when others then e := sqlstate; end;
  perform test.eq('T10 guru pending tak bisa approve diri', e, '42501');
end $$;

-- ---------- T11 catatan bimbingan ----------
do $$ declare e text; begin
  perform test.login('44444444-4444-4444-4444-444444444444');
  insert into public.counseling_notes(student_id, counselor_id, note)
  values ('11111111-1111-1111-1111-111111111111','44444444-4444-4444-4444-444444444444','Diskusi awal');
  perform test.eq('T11a guru A menulis catatan A1', 1, 1);
  begin insert into public.counseling_notes(student_id, counselor_id, note)
        values ('33333333-3333-3333-3333-333333333333','44444444-4444-4444-4444-444444444444','Salah sekolah');
  exception when others then e := sqlstate; end;
  perform test.eq('T11b guru A tak bisa catat siswa B1', e, '42501');
end $$;
do $$ begin
  perform test.login('11111111-1111-1111-1111-111111111111');
  perform test.eq('T11c siswa tak membaca catatan bimbingan', (select count(*) from public.counseling_notes)::int, 0);
end $$;
do $$ begin
  perform test.login('66666666-6666-6666-6666-666666666666');
  perform test.eq('T11d guru B tak membaca catatan sekolah A', (select count(*) from public.counseling_notes)::int, 0);
end $$;

-- ---------- T12 persetujuan Guru BK lewat RPC admin ----------
do $$ declare e text; begin
  perform test.login('55555555-5555-5555-5555-555555555555');
  begin perform public.review_counselor('55555555-5555-5555-5555-555555555555','approved');
  exception when others then e := sqlstate; end;
  perform test.eq('T12a non-admin tak bisa memanggil review_counselor', e, '42501');
end $$;
do $$ begin
  perform test.login('77777777-7777-7777-7777-777777777777');
  perform public.review_counselor('55555555-5555-5555-5555-555555555555','approved');
  perform test.eq('T12b admin menyetujui guru pending',
    (select status::text from public.counselors where id='55555555-5555-5555-5555-555555555555'), 'approved');
end $$;
do $$ begin
  perform test.login('55555555-5555-5555-5555-555555555555');
  perform test.eq('T12c guru yang disetujui kini melihat siswa sekolahnya',
    (select count(*) from public.profiles where role='student')::int, 2);
end $$;

-- ---------- T13 tabel khusus backend ----------
do $$ declare e text; begin
  perform test.login('44444444-4444-4444-4444-444444444444');
  begin perform count(*) from public.lmi_job_postings;
  exception when others then e := sqlstate; end;
  perform test.eq('T13a klien tak bisa baca lmi_job_postings', e, '42501');
  e := null;
  begin perform count(*) from public.alumni_outcomes;
  exception when others then e := sqlstate; end;
  perform test.eq('T13b klien tak bisa baca alumni_outcomes', e, '42501');
end $$;

-- ---------- T14 anon ----------
do $$ declare e text; begin
  perform test.anon();
  perform test.eq('T14a anon bisa membaca daftar sekolah', (select count(*) from public.schools)::int, 2);
  begin perform verification_code from public.schools;
  exception when others then e := sqlstate; end;
  perform test.eq('T14b anon tak bisa baca kode verifikasi', e, '42501');
  perform test.eq('T14c anon tak melihat profil', (select count(*) from public.profiles)::int, 0);
end $$;
do $$ declare e text; begin
  perform test.login('11111111-1111-1111-1111-111111111111');
  begin perform verification_code from public.schools;
  exception when others then e := sqlstate; end;
  perform test.eq('T14d siswa login tak bisa baca kode verifikasi', e, '42501');
end $$;

-- ---------- T15 view ringkasan mengikuti RLS ----------
do $$ begin
  perform test.login('44444444-4444-4444-4444-444444444444');
  perform test.eq('T15a view guru A: 2 siswa', (select count(*) from public.v_student_overview)::int, 2);
end $$;
do $$ begin
  perform test.login('66666666-6666-6666-6666-666666666666');
  perform test.eq('T15b view guru B: 1 siswa', (select count(*) from public.v_student_overview)::int, 1);
  perform test.eq('T15c semesters_filled B1 = 2',
    (select semesters_filled from public.v_student_overview limit 1)::int, 2);
end $$;
do $$ begin
  perform test.login('11111111-1111-1111-1111-111111111111');
  perform test.eq('T15d view siswa: hanya diri sendiri', (select count(*) from public.v_student_overview)::int, 1);
end $$;

-- ---------- T16 siswa menghapus nilainya sendiri ----------
do $$ declare n int; begin
  perform test.login('22222222-2222-2222-2222-222222222222');
  delete from public.grades where student_id='22222222-2222-2222-2222-222222222222' and semester=2;
  get diagnostics n = row_count;
  perform test.eq('T16 siswa menghapus nilai sendiri (2 baris)', n, 2);
end $$;
