import { useState } from "react";
import { Icon } from "../../components/ui/Shared";
import CardHead from "../../components/ui/CardHead";
import "./Academic.css";

type Skill = {
    name: string;
    current: number;
    required: number;
    rec: string;
};

const initialSkills: Skill[] = [
    {
        name: "Python Programming",
        current: 68,
        required: 90,
        rec: "Kursus Python for Data Science",
    },
    {
        name: "Statistika & Probabilitas",
        current: 82,
        required: 88,
        rec: "Latihan proyek analisis statistik",
    },
    {
        name: "Machine Learning",
        current: 55,
        required: 85,
        rec: "Kelas pengantar Machine Learning",
    },
    {
        name: "Komunikasi Data",
        current: 76,
        required: 82,
        rec: "Praktik presentasi berbasis data",
    },
    {
        name: "Etika & Privasi Data",
        current: 84,
        required: 86,
        rec: "Modul etika, privasi, dan penggunaan data",
    },
    ];

    function getPriority(gap: number) {
    if (gap >= 20) {
        return {
        label: "Prioritas Tinggi",
        color: "high",
        };
    }

    if (gap >= 5) {
        return {
        label: "Prioritas Sedang",
        color: "medium",
        };
    }

    return {
        label: "Prioritas Rendah",
        color: "low",
    };
}

export default function Skills() {
    const [tab, setTab] = useState<"gap" | "plan">("gap");
    const [assessmentOpen, setAssessmentOpen] = useState(false);
    const [skills, setSkills] = useState<Skill[]>(initialSkills);
    const [draftSkills, setDraftSkills] = useState<Skill[]>(initialSkills);
    const [saved, setSaved] = useState(false);

    const readiness = Math.round(
        (skills.reduce(
        (total, skill) =>
            total +
            Math.min(100, (skill.current / skill.required) * 100),
        0,
        ) /
        skills.length),
    );

    const sortedSkills = [...skills].sort(
        (a, b) =>
        b.required - b.current - (a.required - a.current),
    );

    const topPriority = sortedSkills[0];

    const openAssessment = () => {
        if (assessmentOpen) {
        setAssessmentOpen(false);
        return;
        }

        setDraftSkills(skills.map((skill) => ({ ...skill })));
        setSaved(false);
        setAssessmentOpen(true);
    };

    const updateSkill = (name: string, value: number) => {
        setDraftSkills((current) =>
        current.map((skill) =>
            skill.name === name
            ? { ...skill, current: value }
            : skill,
        ),
        );
    };

    const saveAssessment = () => {
        setSkills(draftSkills.map((skill) => ({ ...skill })));
        setAssessmentOpen(false);
        setSaved(true);
    };

    return (
        <>
        <section className="skill-hero card">
            <div>
            <span className="eyebrow">TARGET KARIER</span>
            <h1>Data Scientist</h1>
            <p>
                Teknologi & Analitik · Berdasarkan self-assessment
                demonstrasi
            </p>
            </div>


<div className="readiness">
<div
  className="completion-ring"
  style={{
    background: `conic-gradient(
      var(--purple) ${readiness}%,
      #e9e3f7 ${readiness}% 100%
    )`,
  }}
  aria-label={`Estimasi kesiapan karier ${readiness}%`}
>
  <span className="completion-ring-value">
  <span className="readiness-number">{readiness}</span>
  <small className="readiness-percent">%</small>
</span>
</div>

  <div className="readiness-info">
    <strong>Estimasi Kesiapan Karier</strong>

    <span className="readiness-level">
      {readiness >= 80
        ? "Kesiapan tinggi"
        : readiness >= 60
        ? "Cukup siap"
        : "Perlu pengembangan"}
    </span>

    <span className="readiness-verification">
      <i className="readiness-status-dot" />
      Belum Diverifikasi
    </span>
  </div>
</div>
        </section>

        <div className="self-assessment-note">
            <Icon name="info" size={19} />

            <div>
            <strong>
                Penilaian diri belum diverifikasi
            </strong>
            <span>
                Tingkat kemampuan merupakan estimasi berdasarkan penilaian
                mandiri siswa. Data awal masih berupa simulasi dan belum diverifikasi oleh Guru BK.
            </span>
            </div>

            <button
            type="button"
            className="btn secondary"
            onClick={openAssessment}
            >
            {assessmentOpen ? "Tutup" : "Perbarui Penilaian"}
            </button>
        </div>

        {assessmentOpen && (
            <section className="card self-assessment-panel">
            <CardHead
                title="Penilaian Diri Keterampilan"
                subtitle="Geser sesuai tingkat kenyamananmu saat ini"
            />

            <div className="assessment-slider-grid">
                {draftSkills.map((skill) => (
                <label key={skill.name}>
                    <span>{skill.name}</span>

                    <input
                    type="range"
                    min="0"
                    max="100"
                    value={skill.current}
                    onChange={(event) =>
                        updateSkill(
                        skill.name,
                        Number(event.target.value),
                        )
                    }
                    />

                    <b>{skill.current}%</b>
                </label>
                ))}
            </div>

            <button
                type="button"
                className="btn primary"
                onClick={saveAssessment}
            >
                Simpan Penilaian Diri
            </button>
            </section>
        )}

        {saved && (
            <div className="inline-success">
            <Icon name="check" size={16} />
            Penilaian diri berhasil diperbarui.
            </div>
        )}

        <div className="tabs">
            <button
            type="button"
            className={tab === "gap" ? "active" : ""}
            onClick={() => setTab("gap")}
            >
            Peta Kesenjangan
            </button>

            <button
            type="button"
            className={tab === "plan" ? "active" : ""}
            onClick={() => setTab("plan")}
            >
            Rencana Belajar
            </button>
        </div>

        {tab === "gap" ? (
            <section className="card skill-table-card">
            <CardHead
                title="Perbandingan Keterampilan"
                subtitle="Kemampuan saat ini dibandingkan dengan kebutuhan umum industri"
            />

            <div className="skill-legend">
                <span>
                <i className="current" />
                Kemampuanmu
                </span>

                <span>
                <i className="required" />
                Kebutuhan industri
                </span>
            </div>

            {skills.map((skill) => {
                const gap = Math.max(
                0,
                skill.required - skill.current,
                );
                const priority = getPriority(gap);

                return (
                <div className="skill-gap-row" key={skill.name}>
                    <div className="skill-name">
                    <strong>{skill.name}</strong>
                    <span className={priority.color}>
                        {priority.label}
                    </span>
                    </div>

                    <div className="dual-bar">
                    <div>
                        <i
                        style={{
                            width: `${skill.current}%`,
                        }}
                        />
                        <span>{skill.current}%</span>
                    </div>

                    <div>
                        <i
                        style={{
                            width: `${skill.required}%`,
                        }}
                        />
                        <span>{skill.required}%</span>
                    </div>
                    </div>

                    <div className="gap-num">
                    <span>Gap</span>
                    <strong>{gap}%</strong>
                    </div>
                </div>
                );
            })}
            </section>
        ) : (
            <section className="learning-grid">
            {sortedSkills.map((skill, index) => {
                const gap = Math.max(
                0,
                skill.required - skill.current,
                );
                const priority = getPriority(gap);

                return (
                <article
                    className="card learning-card"
                    key={skill.name}
                >
                    <span className="learning-number">
                    0{index + 1}
                    </span>

                    <span
                    className={`priority ${priority.color}`}
                    >
                    {priority.label}
                    </span>

                    <h3>{skill.rec}</h3>

                    <p>
                    Bangun kemampuan {skill.name} melalui
                    latihan terstruktur dan proyek portofolio.
                    </p>

                    <div>
                    <span>Estimasi 4–6 minggu</span>
                    <button type="button">
                        Mulai rencana
                        <Icon name="arrow" size={15} />
                    </button>
                    </div>
                </article>
                );
            })}
            </section>
        )}

        <section className="recommendation-callout">
            <div className="callout-icon">
            <Icon name="spark" size={27} />
            </div>

            <div>
            <h3>Fokus rekomendasi minggu ini</h3>

            <p>
                {topPriority.required > topPriority.current
                ? `Mulai dari ${topPriority.name} karena memiliki gap terbesar sebesar ${
                    topPriority.required - topPriority.current
                    }%. Alokasikan 3–4 jam per minggu untuk teori dan proyek mini.`
                : "Tidak ada gap keterampilan dalam simulasi saat ini. Pertahankan kemampuan melalui latihan dan proyek portofolio."}
            </p>
            </div>

            <button
            type="button"
            className="btn secondary"
            onClick={() => setTab("plan")}
            >
            Lihat Rencana Belajar
            </button>
        </section>

        <div className="disclaimer">
            <Icon name="info" size={18} />
            <span>
            Standar keterampilan industri dan skor pada
            halaman ini adalah{" "}
            <strong>data demonstrasi</strong>,
            bukan penilaian profesional.
            </span>
        </div>
        </>
    );
}