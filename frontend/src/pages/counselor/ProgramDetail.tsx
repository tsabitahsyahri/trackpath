import { useState } from "react";
import { counselorStudents, getProgramDetail } from "../../data/counselorData";
import type { AppPage } from "../../types/navigation";

type Props = {
  studentId: number;
  programName: string;
  navigate: (page: AppPage) => void;
};

export default function ProgramDetail({ studentId, programName, navigate }: Props) {
  const s = counselorStudents[studentId] || counselorStudents[0];
  const targetName = programName || s.topMajors[0]?.name || "Sistem Informasi";
  const program = getProgramDetail(targetName);
  const matchedMajor = s.topMajors.find((m) => m.name === targetName);
  const matchScore = matchedMajor ? matchedMajor.score : s.matchScore;
  const [addedToast, setAddedToast] = useState("");

  function addToNote() {
    const storageKey = `bk-note-${s.id}`;
    const existing = localStorage.getItem(storageKey) || s.defaultNote || "";
    const line = `Bahan diskusi prodi ${program.name} (kecocokan ${matchScore}%): bandingkan dengan minat, kemampuan akademik, serta preferensi karier siswa.`;
    const updated = existing.includes(line) ? existing : `${existing}\n• ${line}`.trim();
    localStorage.setItem(storageKey, updated);
    setAddedToast(`Ditambahkan ke catatan pendampingan ${s.name}.`);
    setTimeout(() => setAddedToast(""), 3000);
  }

  return (
    <div className="bk-page">
      <button
        type="button"
        className="bk-back-link"
        onClick={() => navigate("student-detail")}
      >
        ‹ Kembali ke Detail {s.name}
      </button>

      <section className="bk-program-hero">
        <div className="bk-program-hero-left">
          <div className="bk-eyebrow">{program.category}</div>
          <h1>{program.name}</h1>
          <p>{program.description}</p>
          <div className="bk-program-tags">
            {program.tags.map((tag) => (
              <span className="bk-program-tag" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="bk-program-badge">
          <small>KECOCOKAN PROFIL</small>
          <strong>{matchScore}%</strong>
          <span>{s.name}</span>
        </div>
      </section>

      <div className="bk-program-grid">
        <div className="bk-program-left">
          <section className="bk-card">
            <div className="bk-card-head">
              <div>
                <h2>Apa yang Dipelajari?</h2>
                <p>Contoh area pembelajaran utama selama perkuliahan</p>
              </div>
            </div>

            <div className="bk-topics-grid">
              {program.topics.map((topic, idx) => (
                <div className="bk-topic-item" key={topic}>
                  <span className="bk-topic-num">{String(idx + 1).padStart(2, "0")}</span>
                  <b>{topic}</b>
                </div>
              ))}
            </div>
          </section>

          <section className="bk-card">
            <div className="bk-card-head">
              <div>
                <h2>Prospek Kerja Masa Depan</h2>
                <p>Pilihan profesi yang relevan setelah lulus</p>
              </div>
            </div>

            <div className="bk-careers-grid">
              {program.careers.map((job) => (
                <article className="bk-career-card" key={job.code}>
                  <span className="bk-topic-num">{job.code}</span>
                  <div className="bk-career-body">
                    <h3>{job.title}</h3>
                    <p>{job.desc}</p>
                    <span className="bk-career-pill">{job.badge}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="bk-program-right">
          <section className="bk-card bk-projection-card">
            <div className="bk-eyebrow">PROYEKSI BIDANG</div>
            <div className="bk-proj-score">
              <strong>{program.projectionScore}</strong>
              <span>/ 100</span>
            </div>
            <h2>{program.projectionTitle}</h2>
            <p>{program.projectionDesc}</p>
            <div className="bk-proj-track">
              <div className="bk-proj-fill" style={{ width: `${program.projectionScore}%` }} />
            </div>
            <small>Indikator demonstrasi berdasarkan tren industri</small>
          </section>

          <section className="bk-card">
            <div className="bk-card-head">
              <div>
                <h2>Kompetensi Penting</h2>
                <p>Bekal yang perlu mulai dikembangkan</p>
              </div>
            </div>

            <div className="bk-comp-list">
              {program.competencies.map((comp) => (
                <div className="bk-comp-item" key={comp}>
                  <span className="bk-dot" style={{ background: "#65B99B" }} />
                  <span>{comp}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bk-card bk-discussion-card">
            <h2>Bahan Diskusi Konseling</h2>
            <p>
              Bandingkan jurusan ini dengan minat, kemampuan akademik, biaya studi, serta preferensi
              karier siswa.
            </p>
            <button
              type="button"
              className="bk-primary-btn"
              style={{ width: "100%" }}
              onClick={addToNote}
            >
              Tambahkan ke Catatan
            </button>
            {addedToast && <div className="bk-toast">{addedToast}</div>}
          </section>
        </aside>
      </div>
    </div>
  );
}
