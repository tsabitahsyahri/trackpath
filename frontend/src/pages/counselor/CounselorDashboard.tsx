import { useMemo, useState } from "react";
import { Icon } from "../../components/ui/Shared";
import {
  attentionStudents,
  classCompletion,
  counselorProfile,
  counselorStudents,
  fieldDistribution,
  recentActivities,
  type CounselorStudent,
} from "../../data/counselorData";
import type { AppPage } from "../../types/navigation";

function statusClass(status: CounselorStudent["status"]) {
  if (status === "Lengkap") return "ok";
  if (status === "Perlu ditinjau") return "warn";
  return "miss";
}

function buildDonutGradient(items: typeof fieldDistribution) {
  let acc = 0;
  const stops = items.map((item) => {
    const start = acc;
    acc += item.percent;
    return `${item.color} ${start}% ${acc}%`;
  });
  return `conic-gradient(${stops.join(", ")})`;
}

type Props = {
  navigate: (page: AppPage) => void;
  onSelectStudent: (studentId: number) => void;
};

export default function CounselorDashboard({ navigate, onSelectStudent }: Props) {
  const [search, setSearch] = useState("");
  const [kelas, setKelas] = useState("Semua Kelas");
  const classOptions = ["Semua Kelas", "XII IPA 1", "XII IPA 2", "XII IPA 3", "XII IPS 1"];

  const latestStudents = useMemo(
    () =>
      counselorStudents
        .slice(0, 5)
        .filter(
          (s) =>
            s.name.toLowerCase().includes(search.toLowerCase()) &&
            (kelas === "Semua Kelas" || s.className === kelas)
        ),
    [search, kelas]
  );

  const openStudent = (id: number) => {
    onSelectStudent(id);
    navigate("student-detail");
  };

  const stats = counselorProfile.stats;

  return (
    <div className="bk-page">
      <section className="bk-welcome-banner">
        <div>
          <div className="bk-eyebrow">RINGKASAN SEKOLAH</div>
          <h1>Selamat datang, Bu Rina!</h1>
          <p>Pantau perkembangan akademik dan kesiapan pendidikan siswa dalam satu tempat.</p>
        </div>
        <button
          type="button"
          className="bk-primary-btn"
          onClick={() => navigate("monitoring")}
        >
          Lihat Semua Siswa
        </button>
      </section>

      <section className="bk-kpi-grid">
        <article className="bk-kpi-card lilac">
          <div className="bk-kpi-num">01</div>
          <div className="bk-kpi-body">
            <small>Total Siswa</small>
            <strong>{stats.totalStudents}</strong>
            <span>{stats.classes} kelas terpantau</span>
          </div>
        </article>

        <article className="bk-kpi-card mint">
          <div className="bk-kpi-num">02</div>
          <div className="bk-kpi-body">
            <small>Data Akademik Lengkap</small>
            <strong>{stats.completeAcademic}</strong>
            <span>{stats.completePercent}% dari total siswa</span>
          </div>
        </article>

        <article className="bk-kpi-card peach">
          <div className="bk-kpi-num">03</div>
          <div className="bk-kpi-body">
            <small>Siswa Sudah Dianalisis</small>
            <strong>{stats.analyzed}</strong>
            <span>{stats.analyzedThisWeek} analisis minggu ini</span>
          </div>
        </article>

        <article className="bk-kpi-card yellow">
          <div className="bk-kpi-num">04</div>
          <div className="bk-kpi-body">
            <small>Membutuhkan Pendampingan</small>
            <strong>{stats.needsAttention}</strong>
            <span>Perlu pendampingan lanjutan</span>
          </div>
        </article>
      </section>

      <div className="bk-dash-row">
        <section className="bk-card bk-card-dist">
          <div className="bk-card-head">
            <div>
              <h2>Distribusi Bidang Studi</h2>
              <p>Rekomendasi bidang studi siswa kelas XII</p>
            </div>
          </div>

          <div className="bk-dist-body">
            <div
              className="bk-donut-wrap"
              style={{ background: buildDonutGradient(fieldDistribution) }}
            >
              <div className="bk-donut-hole">
                <strong>{stats.analyzed}</strong>
                <span>Siswa</span>
              </div>
            </div>

            <div className="bk-legend">
              {fieldDistribution.map((item) => (
                <div className="bk-legend-row" key={item.label}>
                  <span className="bk-legend-left">
                    <span className="bk-dot" style={{ background: item.color }} />
                    <span>{item.label}</span>
                  </span>
                  <b>{item.percent}%</b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bk-card bk-card-attention">
          <div className="bk-card-head">
            <div>
              <h2>Siswa Membutuhkan Perhatian</h2>
              <p>Data belum lengkap, performa menurun, atau hasil analisis belum ditinjau</p>
            </div>
          </div>

          <div className="bk-attention-list">
            {attentionStudents.map((item) => (
              <button
                key={item.id}
                type="button"
                className="bk-attention-item"
                style={{ background: item.bg }}
                onClick={() => openStudent(item.id)}
              >
                <span className="bk-att-avatar">{item.initials}</span>
                <span className="bk-att-text">
                  <b>{item.name}</b>
                  <small>{item.reason}</small>
                </span>
                <span className="bk-chevron">›</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="bk-dash-row">
        <section className="bk-card">
          <div className="bk-card-head">
            <div>
              <h2>Kelengkapan Data Akademik</h2>
              <p>Status data nilai siswa kelas XII</p>
            </div>
          </div>

          <div className="bk-progress-track">
            <div className="bk-progress-fill" style={{ width: `${stats.completePercent}%` }} />
          </div>

          <div className="bk-completion-legend">
            <span>
              <span className="bk-dot" style={{ background: "#54C4A0" }} />
              Lengkap · {stats.completeAcademic} siswa
            </span>
            <span>
              <span className="bk-dot" style={{ background: "#F5AA95" }} />
              Belum lengkap · {stats.totalStudents - stats.completeAcademic} siswa
            </span>
          </div>

          <div className="bk-class-pills">
            {classCompletion.map((pill) => (
              <span className="bk-class-pill" key={pill.label} style={{ background: pill.bg }}>
                {pill.label}
              </span>
            ))}
          </div>
        </section>

        <section className="bk-card">
          <div className="bk-card-head">
            <div>
              <h2>Aktivitas Terbaru</h2>
              <p>Pembaruan data dan analisis siswa</p>
            </div>
          </div>

          <div className="bk-activity-list">
            {recentActivities.map((act) => (
              <button
                key={act.text}
                type="button"
                className="bk-activity-item"
                onClick={() => openStudent(act.studentId)}
              >
                <span className="bk-att-avatar">{act.initials}</span>
                <span className="bk-act-text">{act.text}</span>
                <span className="bk-act-time">{act.time}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="bk-card">
        <div className="bk-table-toolbar">
          <div className="bk-card-head" style={{ marginBottom: 0 }}>
            <div>
              <h2>Daftar Siswa Terbaru</h2>
              <p>{latestStudents.length} siswa ditampilkan</p>
            </div>
          </div>

          <div className="bk-filter-controls">
            <label className="bk-search-box">
              <Icon name="search" size={14} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama siswa..."
              />
            </label>
            <select
              className="bk-select"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              aria-label="Pilih kelas"
            >
              {classOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bk-table-wrap">
          <table className="bk-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Kelas</th>
                <th>Rata-rata</th>
                <th>Rekomendasi Bidang</th>
                <th>Kecocokan</th>
                <th>Status</th>
                <th aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {latestStudents.map((s) => (
                <tr key={s.nisn} onClick={() => openStudent(s.id)}>
                  <td>
                    <div className="bk-student-cell">
                      <span className="bk-table-avatar">{s.initials}</span>
                      <b>{s.name}</b>
                    </div>
                  </td>
                  <td>{s.className}</td>
                  <td>
                    <b>{s.average}</b>
                  </td>
                  <td>{s.recommendation}</td>
                  <td>
                    <span className="bk-match-pill">{s.matchScore}%</span>
                  </td>
                  <td>
                    <span className={`bk-status-pill ${statusClass(s.status)}`}>{s.status}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="bk-row-arrow"
                      aria-label={`Lihat detail ${s.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        openStudent(s.id);
                      }}
                    >
                      ›
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {latestStudents.length === 0 && (
          <p className="bk-empty-msg">Tidak ada siswa yang sesuai dengan filter.</p>
        )}
      </section>

      <div className="bk-footer-notice">
        <span className="bk-info-icon">i</span>
        <span>
          Seluruh hasil analisis pada prototipe ini menggunakan <b>data demonstrasi</b> untuk
          mendukung proses pendampingan.
        </span>
      </div>
    </div>
  );
}
