import { useMemo } from "react";
import type { AppPage } from "../../../types/navigation";
import { dataStatus, initials, loadOverview } from "../../../lib/counselor";
import { useReady } from "../../../lib/session";
import { useAsync } from "../../../lib/useAsync";
import { ErrorBox, Loading } from "../../student/live/Notice";

const COLORS = ["#7c6cf2", "#54c4a0", "#f5aa95", "#f2c94c", "#6fa8dc", "#c79bd9", "#9bbf85", "#e08fa3", "#a0a0b0"];

type Props = { navigate: (p: AppPage) => void; onSelectStudent: (id: string) => void };

export default function CounselorDashboardLive({ navigate, onSelectStudent }: Props) {
  const { profile } = useReady();
  const { data, loading, error, reload } = useAsync(loadOverview, []);

  const stats = useMemo(() => {
    const rows = data ?? [];
    const dist = new Map<string, number>();
    rows.forEach((r) => r.top && dist.set(r.top.name, (dist.get(r.top.name) ?? 0) + 1));
    const analyzed = rows.filter((r) => r.top).length;
    return {
      total: rows.length,
      enough: rows.filter((r) => dataStatus(r) === "Data cukup").length,
      analyzed,
      lacking: rows.filter((r) => dataStatus(r) === "Data kurang"),
      dist: Array.from(dist.entries()).sort((a, b) => b[1] - a[1]).map(([label, n], i) => ({ label, n, color: COLORS[i % COLORS.length], percent: Math.round((n / Math.max(analyzed, 1)) * 100) })),
    };
  }, [data]);

  if (loading) return <Loading text="Memuat data siswa..." />;
  if (error || !data) return <ErrorBox message={error ?? "Gagal memuat data."} onRetry={reload} />;

  let acc = 0;
  const donut = stats.dist.length
    ? `conic-gradient(${stats.dist.map((d) => { const s = acc; acc += (d.n / stats.analyzed) * 100; return `${d.color} ${s}% ${acc}%`; }).join(", ")})`
    : "#e9e3f7";
  const open = (id: string) => { onSelectStudent(id); navigate("student-detail"); };

  return (
    <div className="bk-page">
      <section className="bk-welcome-banner">
        <div>
          <div className="bk-eyebrow">RINGKASAN SEKOLAH</div>
          <h1>Selamat datang, {profile.full_name}!</h1>
          <p>Pantau perkembangan akademik dan kesiapan pendidikan siswa dalam satu tempat.</p>
        </div>
        <button type="button" className="bk-primary-btn" onClick={() => navigate("monitoring")}>Lihat Semua Siswa</button>
      </section>

      <section className="bk-kpi-grid">
        <article className="bk-kpi-card lilac"><div className="bk-kpi-num">01</div><div className="bk-kpi-body"><small>Total Siswa</small><strong>{stats.total}</strong><span>di sekolahmu</span></div></article>
        <article className="bk-kpi-card mint"><div className="bk-kpi-num">02</div><div className="bk-kpi-body"><small>Data Nilai Cukup</small><strong>{stats.enough}</strong><span>minimal 3 semester terisi</span></div></article>
        <article className="bk-kpi-card peach"><div className="bk-kpi-num">03</div><div className="bk-kpi-body"><small>Sudah Dianalisis</small><strong>{stats.analyzed}</strong><span>punya hasil rekomendasi</span></div></article>
        <article className="bk-kpi-card yellow"><div className="bk-kpi-num">04</div><div className="bk-kpi-body"><small>Data Nilai Kurang</small><strong>{stats.lacking.length}</strong><span>perlu dilengkapi</span></div></article>
      </section>

      <div className="bk-dash-row">
        <section className="bk-card bk-card-dist">
          <div className="bk-card-head"><div><h2>Distribusi Bidang Studi</h2><p>Rekomendasi utama terbaru per siswa</p></div></div>
          {stats.dist.length === 0 ? <p className="bk-empty-msg">Belum ada siswa yang dianalisis.</p> : (
            <div className="bk-dist-body">
              <div className="bk-donut-wrap" style={{ background: donut }}>
                <div className="bk-donut-hole"><strong>{stats.analyzed}</strong><span>Siswa</span></div>
              </div>
              <div className="bk-legend">
                {stats.dist.map((d) => (
                  <div className="bk-legend-row" key={d.label}>
                    <span className="bk-legend-left"><span className="bk-dot" style={{ background: d.color }} /><span>{d.label}</span></span>
                    <b>{d.n} ({d.percent}%)</b>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="bk-card bk-card-attention">
          <div className="bk-card-head"><div><h2>Siswa Membutuhkan Perhatian</h2><p>Data nilai kurang dari 3 semester</p></div></div>
          <div className="bk-attention-list">
            {stats.lacking.length === 0 && <p className="bk-empty-msg">Semua siswa memiliki data cukup.</p>}
            {stats.lacking.slice(0, 6).map((r) => (
              <button key={r.student_id} type="button" className="bk-attention-item" onClick={() => open(r.student_id)}>
                <span className="bk-att-avatar">{initials(r.full_name)}</span>
                <span className="bk-att-text"><b>{r.full_name}</b><small>Nilai baru {r.semesters_filled} semester</small></span>
                <span className="bk-chevron">›</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
