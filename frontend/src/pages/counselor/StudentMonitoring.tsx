import { useMemo, useState } from "react";
import { Icon } from "../../components/ui/Shared";
import { counselorStudents, type CounselorStudent } from "../../data/counselorData";
import type { AppPage } from "../../types/navigation";

function statusClass(status: CounselorStudent["status"]) {
  if (status === "Lengkap") return "ok";
  if (status === "Perlu ditinjau") return "warn";
  return "miss";
}

type Props = {
  navigate: (page: AppPage) => void;
  onSelectStudent: (studentId: number) => void;
};

export default function StudentMonitoring({ navigate, onSelectStudent }: Props) {
  const [search, setSearch] = useState("");
  const [kelas, setKelas] = useState("Semua Kelas");
  const [status, setStatus] = useState("Semua Status");

  const classOptions = ["Semua Kelas", "XII IPA 1", "XII IPA 2", "XII IPA 3", "XII IPS 1"];
  const statusOptions = ["Semua Status", "Lengkap", "Perlu ditinjau", "Belum Lengkap"];

  const filtered = useMemo(
    () =>
      counselorStudents.filter(
        (s) =>
          s.name.toLowerCase().includes(search.toLowerCase()) &&
          (kelas === "Semua Kelas" || s.className === kelas) &&
          (status === "Semua Status" || s.status === status)
      ),
    [search, kelas, status]
  );

  const openStudent = (id: number) => {
    onSelectStudent(id);
    navigate("student-detail");
  };

  function exportCsv() {
    const header = [
      "Nama Siswa",
      "NISN",
      "Kelas",
      "Rata-rata",
      "Rekomendasi Bidang",
      "Kecocokan",
      "Status",
    ];
    const lines = [
      header.join(","),
      ...filtered.map((s) =>
        [
          `"${s.name}"`,
          s.nisn,
          `"${s.className}"`,
          `"${s.average}"`,
          `"${s.recommendation}"`,
          `${s.matchScore}%`,
          `"${s.status}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ringkasan-siswa-trackpath.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bk-page">
      <div className="bk-page-header">
        <div>
          <div className="bk-eyebrow">DATA SISWA</div>
          <h1>Direktori Siswa</h1>
          <p>Telusuri profil akademik dan hasil analisis siswa kelas XII.</p>
        </div>
        <button type="button" className="bk-primary-btn" onClick={exportCsv}>
          Ekspor Ringkasan
        </button>
      </div>

      <section className="bk-card">
        <div className="bk-dir-filters">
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
            aria-label="Filter kelas"
          >
            {classOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="bk-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter status"
          >
            {statusOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <span className="bk-dir-count">{filtered.length} siswa ditemukan</span>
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
              {filtered.map((s) => (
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

        {filtered.length === 0 && (
          <p className="bk-empty-msg">Tidak ada siswa yang cocok dengan filter.</p>
        )}
      </section>
    </div>
  );
}
