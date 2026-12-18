import { useState } from "react";
import type { AppPage } from "../../../types/navigation";
import { analyzeSkillGap, getSupabase, predictStudyProgram, recommendUniversities } from "../../../lib/api";
import { dataStatus, initials, MIN_SEMESTERS } from "../../../lib/counselor";
import { useReady } from "../../../lib/session";
import { describeError, useAsync } from "../../../lib/useAsync";
import { Disclaimer, ErrorBox, Loading } from "../../student/live/Notice";

type Note = { id: string; note: string; created_at: string };

export default function CounselorStudentDetailLive({ studentId, navigate }: { studentId: string | null; navigate: (p: AppPage) => void }) {
  const { userId } = useReady();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sem, setSem] = useState(1);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [gradeMsg, setGradeMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const base = useAsync(async () => {
    if (!studentId) throw new Error("Pilih siswa dari direktori.");
    const sb = getSupabase();
    const [p, s, g, subj, notes] = await Promise.all([
      sb.from("profiles").select("full_name").eq("id", studentId).maybeSingle(),
      sb.from("students").select("nisn, class_name, career_target_id").eq("id", studentId).maybeSingle(),
      sb.from("grades").select("semester, subject_id, score").eq("student_id", studentId),
      sb.from("subjects").select("id, name").order("id"),
      sb.from("counseling_notes").select("id, note, created_at").eq("student_id", studentId).order("created_at", { ascending: false }),
    ]);
    for (const r of [p, s, g, subj, notes]) if (r.error) throw new Error(r.error.message);
    if (!p.data) throw new Error("Siswa tidak ditemukan atau di luar sekolahmu.");
    return { name: p.data.full_name as string, student: s.data as { nisn: string | null; class_name: string | null; career_target_id: string | null } | null,
      grades: (g.data ?? []) as { semester: number; subject_id: number; score: number }[], subjects: (subj.data ?? []) as { id: number; name: string }[],
      notes: (notes.data ?? []) as Note[] };
  }, [studentId]);

  const careerId = base.data?.student?.career_target_id ?? null;
  const pred = useAsync(async () => (studentId && base.data ? predictStudyProgram(studentId) : null), [studentId, base.data?.name, base.data?.grades.map((g) => g.score).join(",")]);
  const uni = useAsync(async () => (studentId && base.data ? recommendUniversities(studentId) : null), [studentId, base.data?.name, base.data?.grades.map((g) => g.score).join(",")]);
  const gap = useAsync(async () => (studentId && careerId ? analyzeSkillGap(studentId, careerId) : null), [studentId, careerId]);

  if (base.loading) return <Loading />;
  if (base.error || !base.data) return (
    <div className="bk-page"><ErrorBox message={base.error ?? "Gagal memuat."} onRetry={base.reload} />
      <button type="button" className="bk-back-link" onClick={() => navigate("monitoring")}>‹ Kembali ke Direktori Siswa</button></div>
  );
  const d = base.data;
  const sems = new Set(d.grades.map((g) => g.semester)).size;
  const avg = d.grades.length ? Math.round((d.grades.reduce((a, g) => a + Number(g.score), 0) / d.grades.length) * 10) / 10 : null;
  const bySubject = d.subjects.map((s) => {
    const sc = d.grades.filter((g) => g.subject_id === s.id).map((g) => Number(g.score));
    return { name: s.name, score: sc.length ? Math.round((sc.reduce((a, b) => a + b, 0) / sc.length) * 10) / 10 : null };
  }).filter((x) => x.score !== null) as { name: string; score: number }[];
  const status = dataStatus({ semesters_filled: sems });

  async function saveGrades() {
    if (!studentId) return;
    setGradeMsg(null);
    const changes: { semester: number; subject_id: number; score: number }[] = [];
    for (const [key, raw] of Object.entries(edits)) {
      const [semester, subject_id] = key.split(":").map(Number);
      const score = Number(raw);
      const old = d.grades.find((g) => g.semester === semester && g.subject_id === subject_id);
      if (!old || raw.trim() === "" || Number(old.score) === score) continue;
      if (!Number.isFinite(score) || score < 0 || score > 100) { setGradeMsg({ ok: false, text: "Nilai harus berupa angka 0 sampai 100." }); return; }
      changes.push({ semester, subject_id, score });
    }
    if (changes.length === 0) { setGradeMsg({ ok: false, text: "Tidak ada perubahan nilai." }); return; }
    setSaving(true);
    try {
      const sb = getSupabase();
      for (const c of changes) {
        const { error } = await sb.from("grades").update({ score: c.score }).eq("student_id", studentId).eq("semester", c.semester).eq("subject_id", c.subject_id);
        if (error) throw new Error(error.message);
      }
      setEdits({}); setGradeMsg({ ok: true, text: `${changes.length} nilai dikoreksi dan tercatat di riwayat perubahan.` }); base.reload();
    } catch (e) { setGradeMsg({ ok: false, text: describeError(e) }); } finally { setSaving(false); }
  }

  async function saveNote() {
    if (!note.trim() || !studentId) return;
    setSaving(true); setMsg(null);
    try {
      const { error } = await getSupabase().from("counseling_notes").insert({ student_id: studentId, counselor_id: userId, note: note.trim() });
      if (error) throw new Error(error.message);
      setNote(""); setMsg({ ok: true, text: "Catatan tersimpan." }); base.reload();
    } catch (e) { setMsg({ ok: false, text: describeError(e) }); } finally { setSaving(false); }
  }

  return (
    <div className="bk-page">
      <button type="button" className="bk-back-link" onClick={() => navigate("monitoring")}>‹ Kembali ke Direktori Siswa</button>
      <div className="bk-page-header"><div><div className="bk-eyebrow">DETAIL SISWA</div><h1>{d.name}</h1><p>Ringkasan profil, hasil analisis, dan catatan pendampingan.</p></div></div>

      <section className="bk-student-hero">
        <div className="bk-student-hero-left">
          <div className="bk-hero-avatar">{initials(d.name)}</div>
          <div><div className="bk-eyebrow">PROFIL SISWA</div><h2>{d.name}</h2><p>{d.student?.class_name ?? "-"} · NISN {d.student?.nisn ?? "-"}</p></div>
        </div>
        <div className="bk-student-hero-right"><span className={`bk-status-pill ${status === "Data cukup" ? "ok" : "warn"}`}>{status}</span><small>{sems} dari 5 semester terisi</small></div>
      </section>

      <section className="bk-stat-cards-4">
        <article className="bk-stat-card"><span>Rata-rata Akademik</span><strong>{avg ?? "-"}</strong><small>Seluruh mata pelajaran terisi</small></article>
        <article className="bk-stat-card"><span>Rekomendasi Utama</span><strong>{pred.data?.recommended[0]?.cluster_name ?? (pred.loading ? "..." : "-")}</strong><small>{pred.data?.recommended[0]?.band ?? pred.error ?? ""}</small></article>
        <article className="bk-stat-card"><span>Semester Terisi</span><strong>{sems}</strong><small>{sems < MIN_SEMESTERS ? "Hasil dapat berubah saat nilai bertambah" : "Cukup untuk analisis"}</small></article>
        <article className="bk-stat-card"><span>Kesiapan Karier</span><strong>{gap.data ? `${Math.round(gap.data.readiness_pct)}%` : "-"}</strong><small>{gap.data ? gap.data.career.name : "Target karier belum dipilih"}</small></article>
      </section>

      <div className="bk-detail-grid">
        <section className="bk-card">
          <div className="bk-card-head"><div><h2>Performa Akademik</h2><p>Rata-rata nilai per mata pelajaran</p></div></div>
          <div className="bk-perf-list">
            {bySubject.length === 0 && <p className="bk-empty-msg">Belum ada nilai.</p>}
            {bySubject.map((b) => (
              <div className="bk-perf-row" key={b.name}><span>{b.name}</span><div className="bk-perf-bar"><span style={{ width: `${b.score}%` }} /></div><b>{b.score}</b></div>
            ))}
          </div>
        </section>

        <section className="bk-card">
          <div className="bk-card-head"><div><h2>Rekomendasi Bidang Studi</h2><p>Tingkat kecocokan relatif, bukan peluang diterima</p></div></div>
          <div className="bk-rank-list">
            {pred.loading && <p className="bk-empty-msg">Menganalisis...</p>}
            {pred.error && <p className="bk-empty-msg">{pred.error}</p>}
            {pred.data?.recommended.map((c, i) => (
              <div className="bk-rank-item" key={c.cluster_code}><span className="bk-rank-num">{i + 1}</span>
                <div className="bk-rank-info"><b>{c.cluster_name}</b><small>{c.band}</small></div></div>
            ))}
            {pred.data && (pred.data.low_data || pred.data.near_tie || pred.data.uncertain) && (
              <p className="bk-empty-msg">
                {pred.data.low_data && "Data nilai masih sedikit. "}{pred.data.near_tie && "Beberapa bidang berdekatan. "}{pred.data.uncertain && "Pola belum jelas."}
              </p>)}
          </div>
          {pred.data && <Disclaimer text={pred.data.disclaimer} />}
        </section>

        <section className="bk-card">
          <div className="bk-card-head"><div><h2>Program Studi Serupa</h2><p>Program yang mirip dengan profil siswa</p></div></div>
          <div className="bk-rank-list">
            {uni.loading && <p className="bk-empty-msg">Memuat...</p>}
            {uni.error && <p className="bk-empty-msg">{uni.error}</p>}
            {uni.data?.programs.slice(0, 5).map((p, i) => (
              <div className="bk-rank-item" key={`${p.university_abbr}-${p.program}`}><span className="bk-rank-num">{i + 1}</span>
                <div className="bk-rank-info"><b>{p.program} ({p.degree})</b><small>{p.university} · {p.city}</small></div></div>
            ))}
          </div>
        </section>

        <section className="bk-card">
          <div className="bk-card-head"><div><h2>Skill Gap Prioritas</h2><p>{gap.data ? `Target: ${gap.data.career.name}` : "Kompetensi yang perlu ditingkatkan"}</p></div></div>
          <div className="bk-rank-list">
            {!careerId && <p className="bk-empty-msg">Siswa belum memilih target karier.</p>}
            {gap.error && <p className="bk-empty-msg">{gap.error}</p>}
            {gap.data?.items.filter((g) => g.priority === "high" || g.priority === "medium").map((g) => (
              <div className="bk-gap-item" key={g.skill}><span className="bk-gap-code">{g.required_level}%</span><span className="bk-gap-name">{g.skill}</span>
                <span className="bk-gap-prio">{g.priority === "high" ? "Tinggi" : "Sedang"}</span></div>
            ))}
            {gap.data && gap.data.unassessed > 0 && <p className="bk-empty-msg">{gap.data.unassessed} keterampilan belum dinilai siswa.</p>}
          </div>
        </section>

        <section className="bk-card">
          <div className="bk-card-head"><div><h2>Koreksi Nilai</h2><p>Hanya nilai yang sudah diisi siswa; setiap perubahan tercatat</p></div></div>
          <div className="tabs">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" className={sem === n ? "active" : ""} onClick={() => setSem(n)}>Semester {n}</button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12, margin: "14px 0" }}>
            {d.subjects.map((s) => {
              const g = d.grades.find((x) => x.semester === sem && x.subject_id === s.id);
              return (
                <label className="field" key={s.id}>
                  <span>{s.name}</span>
                  <input type="number" min={0} max={100} step="0.1" disabled={!g} placeholder={g ? "" : "Belum diisi"}
                    value={edits[`${sem}:${s.id}`] ?? (g ? String(g.score) : "")}
                    onChange={(e) => setEdits({ ...edits, [`${sem}:${s.id}`]: e.target.value })} />
                </label>
              );
            })}
          </div>
          <div className="bk-note-actions"><button type="button" className="bk-primary-btn" disabled={saving} onClick={saveGrades}>{saving ? "Menyimpan..." : "Simpan Koreksi"}</button></div>
          {gradeMsg && <div className="bk-toast" role="status">{gradeMsg.text}</div>}
        </section>

        <section className="bk-card">
          <div className="bk-card-head"><div><h2>Catatan Pendampingan</h2><p>Catatan internal Guru BK; tidak dapat diubah setelah disimpan</p></div></div>
          <textarea className="bk-note-textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Tulis catatan pendampingan..." rows={4} />
          <div className="bk-note-actions"><button type="button" className="bk-primary-btn" disabled={saving || !note.trim()} onClick={saveNote}>{saving ? "Menyimpan..." : "Simpan Catatan"}</button></div>
          {msg && <div className="bk-toast" role="status">{msg.text}</div>}
          <div className="bk-rank-list" style={{ marginTop: 12 }}>
            {d.notes.map((n) => (
              <div className="bk-rank-item" key={n.id}><div className="bk-rank-info"><b>{new Date(n.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</b><small>{n.note}</small></div></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
