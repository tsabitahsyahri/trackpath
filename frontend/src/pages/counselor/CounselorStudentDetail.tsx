import { useState } from "react";
import { counselorStudents, type CounselorStudent } from "../../data/counselorData";
import type { AppPage } from "../../types/navigation";

function statusClass(status: CounselorStudent["status"]) {
  if (status === "Lengkap") return "ok";
  if (status === "Perlu ditinjau") return "warn";
  return "miss";
}

type Props = {
  studentId: number;
  navigate: (page: AppPage) => void;
  onSelectProgram: (programName: string) => void;
};

export default function CounselorStudentDetail({ studentId, navigate, onSelectProgram }: Props) {
  const s = counselorStudents[studentId] || counselorStudents[0];
  const storageKey = `bk-note-${s.id}`;
  const [note, setNote] = useState(() => localStorage.getItem(storageKey) || s.defaultNote || "");
  const [toast, setToast] = useState("");
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("2026-05-12");
  const [scheduleTopic, setScheduleTopic] = useState("Diskusi pemilihan program studi");

  function saveNote() {
    localStorage.setItem(storageKey, note);
    setToast("Catatan pendampingan berhasil disimpan.");
    setTimeout(() => setToast(""), 2500);
  }

  function downloadSummary() {
    const content = [
      `RINGKASAN SISWA TRACKPATH`,
      `Nama: ${s.name}`,
      `Kelas: ${s.className}`,
      `NISN: ${s.nisn}`,
      `Rata-rata Akademik: ${s.average}`,
      `Rekomendasi Utama: ${s.recommendation} (${s.matchScore}%)`,
      `Status Pendampingan: ${s.status}`,
      ``,
      `Rekomendasi Program Studi:`,
      ...s.topMajors.map((m, idx) => `${idx + 1}. ${m.name} (${m.score}%)`),
      ``,
      `Skill Gap Prioritas:`,
      ...s.skillGaps.map((g) => `${g.code}. ${g.name} - ${g.priority}`),
      ``,
      `Catatan Pendampingan:`,
      note,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ringkasan-${s.name.toLowerCase().replace(/\s+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bk-page">
      <button
        type="button"
        className="bk-back-link"
        onClick={() => navigate("monitoring")}
      >
        ‹ Kembali ke Direktori Siswa
      </button>

      <div className="bk-page-header">
        <div>
          <div className="bk-eyebrow">DETAIL SISWA</div>
          <h1>{s.name}</h1>
          <p>Ringkasan profil, hasil analisis, dan kebutuhan pendampingan siswa.</p>
        </div>
        <button type="button" className="bk-primary-btn" onClick={downloadSummary}>
          Unduh Ringkasan
        </button>
      </div>

      <section className="bk-student-hero">
        <div className="bk-student-hero-left">
          <div className="bk-hero-avatar">{s.initials}</div>
          <div>
            <div className="bk-eyebrow">PROFIL SISWA</div>
            <h2>{s.name}</h2>
            <p>
              {s.className} · NISN {s.nisn}
            </p>
          </div>
        </div>

        <div className="bk-student-hero-right">
          <span className={`bk-status-pill ${statusClass(s.status)}`}>{s.status}</span>
          <small>Terakhir diperbarui {s.updatedAt}</small>
        </div>
      </section>

      <section className="bk-stat-cards-4">
        <article className="bk-stat-card">
          <span>Rata-rata Akademik</span>
          <strong>{s.average}</strong>
          <small>{s.trendText}</small>
        </article>

        <article className="bk-stat-card">
          <span>Rekomendasi Utama</span>
          <strong>{s.recommendation}</strong>
          <small>Berdasarkan profil akademik dan minat</small>
        </article>

        <article className="bk-stat-card">
          <span>Tingkat Kecocokan</span>
          <strong>{s.matchScore}%</strong>
          <small>{s.matchLabel}</small>
        </article>

        <article className="bk-stat-card">
          <span>Status Pendampingan</span>
          <strong>{s.status}</strong>
          <small>Evaluasi terakhir minggu ini</small>
        </article>
      </section>

      <div className="bk-detail-grid">
        <section className="bk-card">
          <div className="bk-card-head">
            <div>
              <h2>Performa Akademik</h2>
              <p>Nilai rata-rata mata pelajaran utama</p>
            </div>
            <button
              type="button"
              className="bk-sem-pill"
              onClick={() => navigate("edit-academic")}
            >
              Semester 5
            </button>
          </div>

          <div className="bk-perf-list">
            {s.academicBars.map((bar) => (
              <div className="bk-perf-row" key={bar.subject}>
                <span>{bar.subject}</span>
                <div className="bk-perf-bar">
                  <span style={{ width: `${bar.score}%` }} />
                </div>
                <b>{bar.score}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="bk-card">
          <div className="bk-card-head">
            <div>
              <h2>Rekomendasi Program Studi</h2>
              <p>Pilihan dengan kecocokan tertinggi</p>
            </div>
          </div>

          <div className="bk-rank-list">
            {s.topMajors.map((m, idx) => (
              <button
                type="button"
                className="bk-rank-item bk-rank-link"
                key={m.name}
                onClick={() => {
                  onSelectProgram(m.name);
                  navigate("program-detail");
                }}
              >
                <span className="bk-rank-num">{idx + 1}</span>
                <div className="bk-rank-info">
                  <b>{m.name}</b>
                  <small>Kecocokan profil siswa · Klik untuk detail</small>
                </div>
                <span className="bk-rank-score">{m.score}%</span>
              </button>
            ))}
          </div>
        </section>

        <section className="bk-card">
          <div className="bk-card-head">
            <div>
              <h2>Skill Gap Prioritas</h2>
              <p>Kompetensi yang disarankan untuk ditingkatkan</p>
            </div>
          </div>

          <div className="bk-rank-list">
            {s.skillGaps.map((g) => (
              <div className="bk-gap-item" key={g.code}>
                <span className="bk-gap-code">{g.code}</span>
                <span className="bk-gap-name">{g.name}</span>
                <span className="bk-gap-prio">{g.priority}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bk-card">
          <div className="bk-card-head">
            <div>
              <h2>Catatan Pendampingan</h2>
              <p>Catatan internal Guru BK untuk tindak lanjut</p>
            </div>
          </div>

          <textarea
            className="bk-note-textarea"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tulis catatan pendampingan..."
            rows={4}
          />

          <div className="bk-note-actions">
            <button
              type="button"
              className="bk-outline-btn"
              onClick={() => setShowSchedule(true)}
            >
              Jadwalkan Konseling
            </button>
            <button type="button" className="bk-primary-btn" onClick={saveNote}>
              Simpan Catatan
            </button>
          </div>

          {toast && <div className="bk-toast">{toast}</div>}
        </section>
      </div>

      {showSchedule && (
        <div className="modal-backdrop" onClick={() => setShowSchedule(false)}>
          <div className="modal card bk-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Jadwalkan Sesi Konseling</h2>
            <p className="bk-modal-sub">Atur jadwal pendampingan untuk {s.name}.</p>
            <label className="field">
              <span>Tanggal Sesi</span>
              <input
                type="date"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Topik Konseling</span>
              <input
                type="text"
                value={scheduleTopic}
                onChange={(e) => setScheduleTopic(e.target.value)}
              />
            </label>
            <div className="bk-note-actions">
              <button
                type="button"
                className="bk-outline-btn"
                onClick={() => setShowSchedule(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="bk-primary-btn"
                onClick={() => {
                  setShowSchedule(false);
                  setToast(`Sesi konseling dijadwalkan pada ${scheduleDate}.`);
                  setTimeout(() => setToast(""), 3000);
                }}
              >
                Konfirmasi Jadwal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
