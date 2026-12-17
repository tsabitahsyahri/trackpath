import { useState } from "react";
import CardHead from "../../../components/ui/CardHead";
import type { AppPage } from "../../../types/navigation";
import { getSupabase } from "../../../lib/api";
import { initials } from "../../../lib/counselor";
import { useReady } from "../../../lib/session";
import { describeError, useAsync } from "../../../lib/useAsync";
import { ErrorBox, Loading } from "./Notice";

type Activity = { id: number; name: string; category: string | null; role: string | null; period: string | null; description: string | null };
const CATEGORIES = ["OSIS", "Pramuka", "PMR", "KIR", "English Club", "Coding Club", "Basket", "Seni dan Musik", "Lainnya"];
const empty = { name: "", category: "OSIS", role: "", period: "", description: "" };
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 } as const;

export default function ProfileLive({ navigate }: { navigate: (p: AppPage) => void }) {
  const { userId, profile, student, email, refreshStudent } = useReady();
  const [name, setName] = useState(profile.full_name);
  const [nisn, setNisn] = useState("");
  const [kelas, setKelas] = useState(student?.class_name ?? "");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [draft, setDraft] = useState(empty);
  const [editId, setEditId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);

  const info = useAsync(async () => {
    const { data, error } = await getSupabase().from("students").select("nisn").eq("id", userId).maybeSingle();
    if (error) throw new Error(error.message);
    setNisn(data?.nisn ?? "");
    return data;
  }, [userId]);
  const acts = useAsync(async () => {
    const { data, error } = await getSupabase().from("student_activities").select("id, name, category, role, period, description").eq("student_id", userId).order("id");
    if (error) throw new Error(error.message);
    return (data ?? []) as Activity[];
  }, [userId]);

  async function run(fn: () => Promise<void>, ok: string) {
    setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); } catch (e) { setMsg({ ok: false, text: describeError(e) }); }
  }
  const saveProfile = () => run(async () => {
    const sb = getSupabase();
    const a = await sb.from("profiles").update({ full_name: name.trim() }).eq("id", userId);
    if (a.error) throw new Error(a.error.message);
    const b = await sb.from("students").update({ nisn: nisn.trim() || null, class_name: kelas.trim() || null }).eq("id", userId);
    if (b.error) throw new Error(b.error.message);
    await refreshStudent();
  }, "Profil tersimpan. Nama di pojok atas diperbarui setelah masuk ulang.");
  const saveActivity = () => run(async () => {
    if (!draft.name.trim()) throw new Error("Nama kegiatan wajib diisi.");
    const row = { name: draft.name.trim(), category: draft.category, role: draft.role.trim() || null, period: draft.period.trim() || null, description: draft.description.trim() || null };
    const sb = getSupabase();
    const r = editId === null ? await sb.from("student_activities").insert({ ...row, student_id: userId }) : await sb.from("student_activities").update(row).eq("id", editId);
    if (r.error) throw new Error(r.error.message);
    setDraft(empty); setEditId(null); setAdding(false); acts.reload();
  }, "Kegiatan tersimpan.");
  const remove = (id: number) => run(async () => {
    const r = await getSupabase().from("student_activities").delete().eq("id", id);
    if (r.error) throw new Error(r.error.message);
    acts.reload();
  }, "Kegiatan dihapus.");

  if (info.loading || acts.loading) return <Loading />;
  if (info.error || acts.error) return <ErrorBox message={(info.error ?? acts.error)!} onRetry={() => { info.reload(); acts.reload(); }} />;

  return (
    <div className="page-grid-profile">
      <aside className="card profile-summary">
        <div className="profile-avatar">{initials(profile.full_name)}</div>
        <h2>{profile.full_name}</h2>
        <p>Siswa{student?.class_name ? ` · ${student.class_name}` : ""}</p>
        <div className="profile-facts">
          <span>Email <strong>{email}</strong></span>
          <span>NISN <strong>{nisn || "-"}</strong></span>
        </div>
        <button type="button" className="btn secondary wide profile-academic-link" onClick={() => navigate("academic")}>Lengkapi Data Akademik</button>
      </aside>

      <div className="profile-forms">
        <section className="card form-card">
          <CardHead title="Informasi Pribadi" subtitle="Data identitas akun TrackPath" />
          <div style={{ ...grid, margin: "16px 0" }}>
            <label className="field"><span>Nama Lengkap</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label className="field"><span>NISN</span><input value={nisn} onChange={(e) => setNisn(e.target.value)} inputMode="numeric" /></label>
            <label className="field"><span>Kelas</span><input value={kelas} onChange={(e) => setKelas(e.target.value)} placeholder="mis. XII IPA 1" /></label>
            <label className="field"><span>Email</span><input value={email} readOnly /></label>
          </div>
          <button type="button" className="btn primary" onClick={saveProfile} disabled={!name.trim()}>Simpan Perubahan</button>
        </section>

        <section className="card form-card">
          <CardHead title="Kegiatan Ekstrakurikuler" subtitle="Pengalaman organisasi dan kegiatan di luar kelas" />
          <button type="button" className="btn secondary" style={{ margin: "12px 0" }} onClick={() => { setAdding(!adding); setEditId(null); setDraft(empty); }}>
            {adding ? "Batal" : "+ Tambah Kegiatan"}
          </button>
          {adding && (
            <div style={{ ...grid, marginBottom: 16 }}>
              <label className="field"><span>Nama Kegiatan</span><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
              <label className="field"><span>Kategori</span>
                <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
              <label className="field"><span>Peran</span><input value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} /></label>
              <label className="field"><span>Periode</span><input value={draft.period} onChange={(e) => setDraft({ ...draft, period: e.target.value })} placeholder="mis. 2023-2025" /></label>
              <label className="field" style={{ gridColumn: "1 / -1" }}><span>Deskripsi</span><input value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
              <button type="button" className="btn primary" onClick={saveActivity}>Simpan Kegiatan</button>
            </div>
          )}
          <div className="activity-entry-list">
            {(acts.data ?? []).length === 0 && <p className="muted">Belum ada kegiatan.</p>}
            {(acts.data ?? []).map((a) => (
              <article className="activity-entry" key={a.id}>
                <div className="activity-entry-icon" />
                <div>
                  <span>{a.category}</span><h4>{a.name}</h4>
                  <p>{[a.role, a.period].filter(Boolean).join(" · ")}{a.description ? ` — ${a.description}` : ""}</p>
                </div>
                <div className="activity-entry-actions">
                  <button type="button" onClick={() => { setDraft({ name: a.name, category: a.category ?? "Lainnya", role: a.role ?? "", period: a.period ?? "", description: a.description ?? "" }); setEditId(a.id); setAdding(true); }}>Edit</button>
                  <button type="button" onClick={() => remove(a.id)}>Hapus</button>
                </div>
              </article>
            ))}
          </div>
          <p className="context-note">Kegiatan digunakan sebagai konteks pendukung dan tidak memengaruhi prediksi model secara langsung.</p>
        </section>
        {msg && <div className={msg.ok ? "inline-success" : "disclaimer"} role="status">{msg.text}</div>}
      </div>
    </div>
  );
}
