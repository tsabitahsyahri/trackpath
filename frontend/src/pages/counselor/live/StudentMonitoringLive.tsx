import { useMemo, useState } from "react";
import { Icon } from "../../../components/ui/Shared";
import type { AppPage } from "../../../types/navigation";
import { dataStatus, initials, loadOverview } from "../../../lib/counselor";
import { useAsync } from "../../../lib/useAsync";
import { ErrorBox, Loading } from "../../student/live/Notice";

type Props = { navigate: (p: AppPage) => void; onSelectStudent: (id: string) => void };

export default function StudentMonitoringLive({ navigate, onSelectStudent }: Props) {
  const { data, loading, error, reload } = useAsync(loadOverview, []);
  const [search, setSearch] = useState("");
  const [kelas, setKelas] = useState("");
  const [status, setStatus] = useState("");

  const classes = useMemo(() => Array.from(new Set((data ?? []).map((r) => r.class_name).filter(Boolean) as string[])).sort(), [data]);
  const rows = useMemo(
    () => (data ?? []).filter((r) =>
      r.full_name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!kelas || r.class_name === kelas) && (!status || dataStatus(r) === status)),
    [data, search, kelas, status],
  );

  if (loading) return <Loading text="Memuat data siswa..." />;
  if (error || !data) return <ErrorBox message={error ?? "Gagal memuat data."} onRetry={reload} />;

  const open = (id: string) => { onSelectStudent(id); navigate("student-detail"); };
  function exportCsv() {
    const q = (v: string | number | null | undefined) => {
      const t = String(v ?? "");
      return `"${(/^[=+\-@]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`; // cegah formula injection di Excel
    };
    const lines = [["Nama", "NISN", "Kelas", "Rata-rata", "Semester terisi", "Rekomendasi utama", "Tingkat", "Status data"].join(","),
      ...rows.map((r) => [r.full_name, r.nisn, r.class_name, r.avg_score, r.semesters_filled, r.top?.name, r.top?.band, dataStatus(r)].map(q).join(","))];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = "ringkasan-siswa-trackpath.csv"; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="bk-page">
      <div className="bk-page-header">
        <div><div className="bk-eyebrow">DATA SISWA</div><h1>Direktori Siswa</h1><p>Telusuri profil akademik dan hasil analisis siswa.</p></div>
        <button type="button" className="bk-primary-btn" onClick={exportCsv}>Ekspor Ringkasan</button>
      </div>
      <section className="bk-card">
        <div className="bk-dir-filters">
          <label className="bk-search-box"><Icon name="search" size={14} />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama siswa..." />
          </label>
          <select className="bk-select" value={kelas} onChange={(e) => setKelas(e.target.value)} aria-label="Filter kelas">
            <option value="">Semua Kelas</option>{classes.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="bk-select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter status">
            <option value="">Semua Status</option><option>Data cukup</option><option>Data kurang</option>
          </select>
          <span className="bk-dir-count">{rows.length} siswa ditemukan</span>
        </div>
        <div className="bk-table-wrap">
          <table className="bk-table">
            <thead><tr><th>Nama Siswa</th><th>Kelas</th><th>Rata-rata</th><th>Rekomendasi Bidang</th><th>Tingkat</th><th>Status Data</th><th aria-label="Aksi" /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.student_id} onClick={() => open(r.student_id)}>
                  <td><div className="bk-student-cell"><span className="bk-table-avatar">{initials(r.full_name)}</span><b>{r.full_name}</b></div></td>
                  <td>{r.class_name ?? "-"}</td>
                  <td><b>{r.avg_score ?? "-"}</b></td>
                  <td>{r.top?.name ?? "Belum dianalisis"}</td>
                  <td>{r.top ? <span className="bk-match-pill">{r.top.band}</span> : "-"}</td>
                  <td><span className={`bk-status-pill ${dataStatus(r) === "Data cukup" ? "ok" : "warn"}`}>{dataStatus(r)} ({r.semesters_filled}/5)</span></td>
                  <td><button type="button" className="bk-row-arrow" aria-label={`Lihat detail ${r.full_name}`} onClick={(e) => { e.stopPropagation(); open(r.student_id); }}>›</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="bk-empty-msg">Tidak ada siswa yang cocok dengan filter.</p>}
      </section>
    </div>
  );
}
