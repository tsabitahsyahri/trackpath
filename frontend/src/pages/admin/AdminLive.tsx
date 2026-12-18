import { useState } from "react";
import { getSupabase } from "../../lib/api";
import { initials } from "../../lib/counselor";
import { useReady } from "../../lib/session";
import { describeError, useAsync } from "../../lib/useAsync";
import { ErrorBox, Loading } from "../student/live/Notice";
import "../../styles/live.css";

type Row = { id: string; full_name: string; school: string; nip_nuptk: string | null; position: string | null; phone: string | null; status: "pending" | "approved" | "rejected"; created_at: string };
const LABEL = { pending: "Menunggu", approved: "Disetujui", rejected: "Ditolak" } as const;

export default function AdminLive({ onLogout }: { onLogout: () => void }) {
  const { profile } = useReady();
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [reasonFor, setReasonFor] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const { data, loading, error, reload } = useAsync(async () => {
    const sb = getSupabase();
    const c = await sb.from("counselors").select("id, nip_nuptk, position, phone, status, created_at").order("created_at", { ascending: false });
    if (c.error) throw new Error(c.error.message);
    const ids = (c.data ?? []).map((r) => r.id);
    const p = ids.length ? await sb.from("profiles").select("id, full_name, school_id").in("id", ids) : { data: [], error: null };
    if (p.error) throw new Error(p.error.message);
    const schoolIds = Array.from(new Set((p.data ?? []).map((x) => x.school_id).filter(Boolean)));
    const s = schoolIds.length ? await sb.from("schools").select("id, name").in("id", schoolIds as string[]) : { data: [], error: null };
    const sname = new Map((s.data ?? []).map((x: { id: string; name: string }) => [x.id, x.name]));
    const pmap = new Map((p.data ?? []).map((x) => [x.id, x]));
    return (c.data ?? []).map((r) => ({
      ...r, full_name: pmap.get(r.id)?.full_name ?? "-", school: sname.get(pmap.get(r.id)?.school_id ?? "") ?? "-",
    })) as Row[];
  }, []);

  async function review(id: string, status: "approved" | "rejected") {
    setBusy(id); setMsg(null);
    try {
      const { error } = await getSupabase().rpc("review_counselor", { p_id: id, p_status: status, p_reason: status === "rejected" ? reason.trim() || null : null });
      if (error) throw new Error(error.message);
      setMsg({ ok: true, text: status === "approved" ? "Guru BK disetujui." : "Pengajuan ditolak." });
      setReasonFor(null); setReason(""); reload();
    } catch (e) { setMsg({ ok: false, text: describeError(e) }); } finally { setBusy(null); }
  }

  const rows = (data ?? []).filter((r) => filter === "all" || r.status === filter);

  return (
    <main className="live" style={{ display: "block", maxWidth: 1100, margin: "0 auto", padding: "24px 20px" }}>
      <div className="bk-page">
        <div className="bk-page-header">
          <div><div className="bk-eyebrow">ADMIN TRACKPATH</div><h1>Persetujuan Guru BK</h1><p>Masuk sebagai {profile.full_name}. Tinjau pengajuan akses Guru BK sebelum akun dapat dipakai.</p></div>
          <button type="button" className="bk-primary-btn" onClick={onLogout}>Keluar</button>
        </div>
        <section className="bk-card">
          <div className="bk-dir-filters">
            <select className="bk-select" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Filter status">
              <option value="pending">Menunggu</option><option value="approved">Disetujui</option><option value="rejected">Ditolak</option><option value="all">Semua</option>
            </select>
            <span className="bk-dir-count">{rows.length} pengajuan</span>
          </div>
          {msg && <div className="bk-toast" role="status">{msg.text}</div>}
          {loading && <Loading />}
          {error && <ErrorBox message={error} onRetry={reload} />}
          {!loading && !error && rows.length === 0 && <p className="bk-empty-msg">Tidak ada pengajuan.</p>}
          <div className="bk-table-wrap">
            <table className="bk-table">
              <thead><tr><th>Nama</th><th>Sekolah</th><th>NIP/NUPTK</th><th>Jabatan</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><div className="bk-student-cell"><span className="bk-table-avatar">{initials(r.full_name)}</span><b>{r.full_name}</b></div></td>
                    <td>{r.school}</td><td>{r.nip_nuptk ?? "-"}</td><td>{r.position ?? "-"}</td>
                    <td><span className={`bk-status-pill ${r.status === "approved" ? "ok" : "warn"}`}>{LABEL[r.status]}</span></td>
                    <td>
                      {reasonFor === r.id ? (
                        <div style={{ display: "flex", gap: 8 }}>
                          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Alasan (opsional)" aria-label="Alasan penolakan" />
                          <button type="button" className="bk-primary-btn" disabled={busy === r.id} onClick={() => review(r.id, "rejected")}>Tolak</button>
                          <button type="button" onClick={() => setReasonFor(null)}>Batal</button>
                        </div>
                      ) : (
                        <div style={{ display: "flex", gap: 8 }}>
                          {r.status !== "approved" && <button type="button" className="bk-primary-btn" disabled={busy === r.id} onClick={() => review(r.id, "approved")}>Setujui</button>}
                          {r.status !== "rejected" && <button type="button" disabled={busy === r.id} onClick={() => { setReasonFor(r.id); setReason(""); }}>Tolak</button>}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
