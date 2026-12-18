import { useEffect, useState } from "react";
import CardHead from "../../../components/ui/CardHead";
import type { AppPage } from "../../../types/navigation";
import { getSupabase } from "../../../lib/api";
import { useReady } from "../../../lib/session";
import { describeError, useAsync } from "../../../lib/useAsync";
import { ErrorBox, Loading } from "./Notice";

type Subject = { id: number; code: string; name: string };
type Grade = { semester: number; subject_id: number; score: number };

export default function AcademicLive({ navigate }: { navigate: (p: AppPage) => void }) {
  const { userId } = useReady();
  const [sem, setSem] = useState(1);
  const [vals, setVals] = useState<Record<string, string>>({}); // key `${semester}:${subject_id}`
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useAsync(async () => {
    const sb = getSupabase();
    const [s, g] = await Promise.all([
      sb.from("subjects").select("id, code, name").order("id"),
      sb.from("grades").select("semester, subject_id, score").eq("student_id", userId),
    ]);
    if (s.error) throw new Error(s.error.message);
    if (g.error) throw new Error(g.error.message);
    return { subjects: (s.data ?? []) as Subject[], grades: (g.data ?? []) as Grade[] };
  }, [userId]);

  useEffect(() => {
    if (!load.data) return;
    const v: Record<string, string> = {};
    load.data.grades.forEach((g) => { v[`${g.semester}:${g.subject_id}`] = String(g.score); });
    setVals(v);
  }, [load.data]);

  if (load.loading) return <Loading />;
  if (load.error || !load.data) return <ErrorBox message={load.error ?? "Gagal memuat nilai."} onRetry={load.reload} />;

  async function save() {
    setMsg(null);
    const existing = new Map((load.data?.grades ?? []).map((g) => [`${g.semester}:${g.subject_id}`, Number(g.score)]));
    const inserts: { student_id: string; semester: number; subject_id: number; score: number }[] = [];
    const updates: { semester: number; subject_id: number; score: number }[] = [];
    const deletes: { semester: number; subject_id: number }[] = [];
    for (const [key, raw] of Object.entries(vals)) {
      const [semester, subject_id] = key.split(":").map(Number);
      const had = existing.has(key);
      if (raw.trim() === "") {
        if (had) deletes.push({ semester, subject_id });
        continue;
      }
      const score = Number(raw);
      if (!Number.isFinite(score) || score < 0 || score > 100) {
        setMsg({ ok: false, text: "Nilai harus berupa angka 0 sampai 100." });
        return;
      }
      if (!had) inserts.push({ student_id: userId, semester, subject_id, score });
      else if (existing.get(key) !== score) updates.push({ semester, subject_id, score });
    }
    if (inserts.length + updates.length + deletes.length === 0) { setMsg({ ok: false, text: "Tidak ada perubahan nilai." }); return; }
    setSaving(true);
    try {
      // Tidak memakai upsert: hak akses kolom hanya mengizinkan insert baris baru dan update kolom score.
      const sb = getSupabase();
      if (inserts.length) {
        const { error } = await sb.from("grades").insert(inserts);
        if (error) throw new Error(error.message);
      }
      for (const u of updates) {
        const { error } = await sb.from("grades").update({ score: u.score }).eq("student_id", userId).eq("semester", u.semester).eq("subject_id", u.subject_id);
        if (error) throw new Error(error.message);
      }
      for (const d of deletes) {
        const { error } = await sb.from("grades").delete().eq("student_id", userId).eq("semester", d.semester).eq("subject_id", d.subject_id);
        if (error) throw new Error(error.message);
      }
      setMsg({ ok: true, text: "Nilai tersimpan." });
      load.reload();
    } catch (e) {
      setMsg({ ok: false, text: describeError(e) });
    } finally { setSaving(false); }
  }

  const subjectCount = load.data.subjects.length;
  const filled = (s: number) => Object.entries(vals).filter(([k, v]) => k.startsWith(`${s}:`) && v.trim() !== "").length;

  return (
    <>
      <section className="card form-card" style={{ padding: 24 }}>
        <CardHead title="Nilai Rapor" subtitle="Isi nilai tiap mata pelajaran per semester (0-100). Mata pelajaran yang tidak kamu ambil boleh dikosongkan." />
        <div className="tabs">
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} type="button" className={sem === s ? "active" : ""} onClick={() => setSem(s)}>
              Semester {s} ({filled(s)}/{subjectCount})
            </button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14, margin: "16px 0" }}>
          {load.data.subjects.map((sub) => (
            <label className="field" key={sub.id}>
              <span>{sub.name}</span>
              <input
                type="number" inputMode="decimal" min={0} max={100} step="0.1" placeholder="0-100"
                value={vals[`${sem}:${sub.id}`] ?? ""}
                onChange={(e) => setVals({ ...vals, [`${sem}:${sub.id}`]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 16 }}>
          <button type="button" className="btn primary" disabled={saving} onClick={save}>{saving ? "Menyimpan..." : "Simpan Nilai"}</button>
          <button type="button" className="btn secondary" onClick={() => navigate("major")}>Lihat hasil analisis</button>
          {msg && <span role="status">{msg.text}</span>}
        </div>
      </section>
    </>
  );
}
