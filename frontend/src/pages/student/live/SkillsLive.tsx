import { useEffect, useState } from "react";
import { Icon } from "../../../components/ui/Shared";
import CardHead from "../../../components/ui/CardHead";
import type { AppPage } from "../../../types/navigation";
import { analyzeSkillGap, getSupabase } from "../../../lib/api";
import { useReady } from "../../../lib/session";
import { describeError, useAsync } from "../../../lib/useAsync";
import { Disclaimer, ErrorBox, Loading } from "./Notice";
import "../Academic.css";

const PRIORITY = {
  high: { label: "Prioritas tinggi", color: "high" },
  medium: { label: "Prioritas sedang", color: "medium" },
  low: { label: "Prioritas rendah", color: "low" },
  none: { label: "Sudah terpenuhi", color: "done" },
} as const;

export default function SkillsLive({ navigate }: { navigate: (p: AppPage) => void }) {
  const { userId, student } = useReady();
  const careerId = student?.career_target_id ?? null;
  const gap = useAsync(async () => (careerId ? analyzeSkillGap(userId, careerId) : null), [userId, careerId]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [tab, setTab] = useState<"gap" | "plan">("gap");

  useEffect(() => {
    const d: Record<string, number> = {};
    gap.data?.items.forEach((it) => { d[it.skill] = it.current_level ?? 0; });
    setDraft(d);
  }, [gap.data]);

  if (!careerId) {
    return (
      <section className="skill-hero card">
        <div>
          <span className="eyebrow">TARGET KARIER</span>
          <h1>Kamu belum memilih target karier</h1>
          <p>Pilih karier terlebih dahulu agar keterampilanmu dapat dianalisis.</p>
          <button type="button" className="btn primary" onClick={() => navigate("career")}>Pilih target karier</button>
        </div>
      </section>
    );
  }
  if (gap.loading) return <Loading text="Menganalisis keterampilan..." />;
  if (gap.error || !gap.data) return <ErrorBox message={gap.error ?? "Hasil belum tersedia."} onRetry={gap.reload} />;
  const d = gap.data;

  async function save() {
    setSaving(true); setMsg(null);
    try {
      const sb = getSupabase();
      const names = d.items.map((i) => i.skill);
      const { data: rows, error: e1 } = await sb.from("skills").select("id, name").in("name", names);
      if (e1) throw new Error(e1.message);
      const idByName = new Map((rows ?? []).map((r: { id: string; name: string }) => [r.name, r.id]));
      const payload = d.items
        .filter((i) => idByName.has(i.skill))
        .map((i) => ({ student_id: userId, skill_id: idByName.get(i.skill), current_level: draft[i.skill] ?? 0 }));
      const { error: e2 } = await sb.from("student_skill_levels").upsert(payload, { onConflict: "student_id,skill_id" });
      if (e2) throw new Error(e2.message);
      setOpen(false);
      gap.reload();
      setMsg({ ok: true, text: "Penilaian diri tersimpan." });
    } catch (e) {
      setMsg({ ok: false, text: describeError(e) });
    } finally { setSaving(false); }
  }

  const level = d.readiness_pct >= 80 ? "Kesiapan tinggi" : d.readiness_pct >= 60 ? "Cukup siap" : "Perlu pengembangan";
  const todo = d.items.filter((i) => i.priority === "high" || i.priority === "medium");

  return (
    <>
      <section className="skill-hero card">
        <div>
          <span className="eyebrow">TARGET KARIER</span>
          <h1>{d.career.name}</h1>
          <p>
            <button type="button" className="btn secondary" onClick={() => navigate("career")}>Ganti target</button>
          </p>
        </div>
        <div className="readiness">
          <div className="completion-ring" style={{ background: `conic-gradient(var(--purple) ${d.readiness_pct}%, #e9e3f7 ${d.readiness_pct}% 100%)` }} aria-label={`Estimasi kesiapan karier ${d.readiness_pct}%`}>
            <span className="completion-ring-value"><span className="readiness-number">{Math.round(d.readiness_pct)}</span><small className="readiness-percent">%</small></span>
          </div>
          <div className="readiness-info">
            <strong>Estimasi Kesiapan Karier</strong>
            <span className="readiness-level">{level}</span>
            <span className="readiness-verification"><i className="readiness-status-dot" />Belum Diverifikasi</span>
          </div>
        </div>
      </section>

      <div className="self-assessment-note">
        <Icon name="info" size={19} />
        <div>
          <strong>Penilaian diri belum diverifikasi</strong>
          <span>{d.note} {d.unassessed > 0 && `${d.unassessed} keterampilan belum kamu nilai.`}</span>
        </div>
        <button type="button" className="btn secondary" onClick={() => setOpen(!open)}>{open ? "Tutup" : "Perbarui Penilaian"}</button>
      </div>

      {open && (
        <section className="card self-assessment-panel">
          <CardHead title="Penilaian Diri Keterampilan" subtitle="Geser sesuai tingkat kenyamananmu saat ini" />
          <div className="assessment-slider-grid">
            {d.items.map((it) => (
              <label key={it.skill}>
                <span>{it.skill}</span>
                <input type="range" min="0" max="100" step="25" value={draft[it.skill] ?? 0} onChange={(e) => setDraft({ ...draft, [it.skill]: Number(e.target.value) })} />
                <b>{draft[it.skill] ?? 0}%</b>
              </label>
            ))}
          </div>
          <button type="button" className="btn primary" disabled={saving} onClick={save}>{saving ? "Menyimpan..." : "Simpan Penilaian Diri"}</button>
        </section>
      )}
      {msg && <div className="inline-success" role="status">{msg.text}</div>}

      <div className="tabs">
        <button type="button" className={tab === "gap" ? "active" : ""} onClick={() => setTab("gap")}>Analisis Gap</button>
        <button type="button" className={tab === "plan" ? "active" : ""} onClick={() => setTab("plan")}>Rencana Belajar</button>
      </div>

      {tab === "gap" ? (
        <section className="card skill-table-card">
          <CardHead title="Keterampilan Saat Ini vs Kebutuhan" />
          {d.items.map((it) => {
            const p = PRIORITY[it.priority];
            return (
              <div className="skill-gap-row" key={it.skill}>
                <div className="skill-name">
                  <strong>{it.skill}</strong>
                  <span className={p.color}>{it.assessed ? p.label : "Belum dinilai"}</span>
                </div>
                <div className="dual-bar">
                  <div><i style={{ width: `${it.current_level ?? 0}%` }} /><span>{it.assessed ? `${it.current_level}%` : "-"}</span></div>
                  <div><i style={{ width: `${it.required_level}%` }} /><span>{it.required_level}%</span></div>
                </div>
                <div className="gap-num"><span>Gap</span><strong>{it.assessed ? `${it.gap}%` : "-"}</strong></div>
              </div>
            );
          })}
        </section>
      ) : (
        <section className="learning-grid">
          {todo.length === 0 && <p className="muted">Belum ada keterampilan prioritas. Nilai keterampilanmu terlebih dahulu.</p>}
          {todo.map((it, i) => (
            <div className="card learning-card" key={it.skill}>
              <span className="learning-number">{i + 1}</span>
              <h3>{it.skill}</h3>
              <span className={`priority ${PRIORITY[it.priority].color}`}>{PRIORITY[it.priority].label}</span>
              <p>Targetkan naik dari {it.current_level ?? 0}% ke {it.required_level}%. Diskusikan sumber belajar yang cocok dengan Guru BK.</p>
            </div>
          ))}
        </section>
      )}
      <Disclaimer text={d.disclaimer} />
    </>
  );
}
