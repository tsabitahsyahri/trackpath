import { useState } from "react";
import { Icon } from "../../../components/ui/Shared";
import CardHead from "../../../components/ui/CardHead";
import type { AppPage } from "../../../types/navigation";
import { getSupabase } from "../../../lib/api";
import { useReady } from "../../../lib/session";
import { describeError, useAsync } from "../../../lib/useAsync";
import { ErrorBox, Loading } from "./Notice";

type Career = { id: string; name: string; description: string | null };
type Req = { required_level: number; demand_share: number | null; skills: { name: string } | { name: string }[] | null };

export default function CareerLive({ navigate }: { navigate: (p: AppPage) => void }) {
  const { userId, student, refreshStudent } = useReady();
  const [search, setSearch] = useState("");
  const [choice, setChoice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const careers = useAsync(async () => {
    const { data, error } = await getSupabase().from("careers").select("id, name, description").order("name");
    if (error) throw new Error(error.message);
    return (data ?? []) as Career[];
  }, []);

  const current = choice ?? student?.career_target_id ?? careers.data?.[0]?.id ?? "";
  const reqs = useAsync(async () => {
    if (!current) return [] as Req[];
    const { data, error } = await getSupabase()
      .from("career_skill_requirements")
      .select("required_level, demand_share, skills(name)")
      .eq("career_id", current)
      .order("demand_share", { ascending: false, nullsFirst: false })
      .limit(10);
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Req[];
  }, [current]);

  if (careers.loading) return <Loading />;
  if (careers.error || !careers.data) return <ErrorBox message={careers.error ?? "Gagal memuat karier."} onRetry={careers.reload} />;

  const q = search.trim().toLowerCase();
  const filtered = careers.data.filter((c) => c.name.toLowerCase().includes(q) || c.id === current);
  const selected = careers.data.find((c) => c.id === current);
  const saved = student?.career_target_id === current;

  async function save() {
    setSaving(true); setMsg(null);
    try {
      const { error } = await getSupabase().from("students").update({ career_target_id: current }).eq("id", userId);
      if (error) throw new Error(error.message);
      await refreshStudent();
      setMsg({ ok: true, text: "Target karier disimpan." });
    } catch (e) {
      setMsg({ ok: false, text: describeError(e) });
    } finally { setSaving(false); }
  }

  return (
    <div className="career-page">
      <section className="career-hero card">
        <div className="career-art"><Icon name="target" size={54} /><span /></div>
        <div>
          <span className="eyebrow">LANGKAH MENUJU MASA DEPAN</span>
          <h1>Karier apa yang ingin kamu capai?</h1>
          <p>Pilih karier target untuk mengetahui keterampilan yang sudah kamu miliki dan yang masih perlu dikembangkan.</p>
        </div>
      </section>

      <section className="card career-selector">
        <CardHead title="Pilih Target Karier" subtitle="Kamu dapat mengubah pilihan kapan saja" />
        <div className="search-large career-search">
          <Icon name="search" size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari pilihan karier..." />
        </div>
        <label className="select-big">
          <span>Karier Pilihan</span>
          <select value={current} onChange={(e) => { setChoice(e.target.value); setMsg(null); }}>
            {filtered.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        {selected && (
          <div className="career-description">
            <div className="career-symbol"><Icon name="chart" /></div>
            <div>
              <h2>{selected.name}</h2>
              <p>{selected.description ?? "Deskripsi belum tersedia."}</p>
            </div>
          </div>
        )}
        <h3>Keterampilan utama</h3>
        {reqs.loading ? <p className="muted">Memuat...</p> : reqs.error ? <p className="muted">{reqs.error}</p> : (
          <div className="chip-list">
            {(reqs.data ?? []).map((r, i) => {
              const s = Array.isArray(r.skills) ? r.skills[0] : r.skills;
              return <button type="button" className="selected" key={i}>{s?.name}</button>;
            })}
          </div>
        )}
        <div style={{ display: "flex", gap: 12, marginTop: 16, alignItems: "center" }}>
          <button type="button" className="btn primary" disabled={saving || saved || !current} onClick={save}>
            {saved ? "Target saat ini" : saving ? "Menyimpan..." : "Jadikan target saya"}
          </button>
          {saved && <button type="button" className="btn secondary" onClick={() => navigate("skills")}>Lihat analisis keterampilan</button>}
          {msg && <span role="status">{msg.text}</span>}
        </div>
      </section>
    </div>
  );
}
