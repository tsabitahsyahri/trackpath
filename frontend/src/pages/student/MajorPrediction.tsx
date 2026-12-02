import { useState } from "react";
import { Icon } from "../../components/ui/Shared";
import CardHead from "../../components/ui/CardHead";
import Progress from "../../components/ui/Progress";
import type { AppPage } from "../../types/navigation";

type MajorPredictionProps = {
    navigate: (page: AppPage) => void;
};

const majors = [
    {
        name: "Teknologi Informasi",
        field: "Komputer & Teknologi",
        score: 92,
        color: "purple",
        desc: "Mempelajari pengembangan sistem, jaringan, dan solusi teknologi digital.",
    },
    {
        name: "Sistem Informasi",
        field: "Bisnis & Teknologi",
        score: 88,
        color: "mint",
        desc: "Menggabungkan teknologi informasi dengan proses dan strategi bisnis.",
    },
    {
        name: "Teknik Industri",
        field: "Rekayasa & Manajemen",
        score: 84,
        color: "peach",
        desc: "Merancang dan mengoptimalkan sistem industri yang kompleks.",
    },
];

const subjectInfluences = [
    { label: "Informatika", value: 96 },
    { label: "Matematika", value: 91 },
    { label: "Bahasa Inggris", value: 86 },
    { label: "Fisika", value: 81 },
];

export default function MajorPrediction({
    navigate,
}: MajorPredictionProps) {
    const [selected, setSelected] = useState(0);

    const selectedMajor = majors[selected];

    return (
        <>
        <section className="result-hero">
            <span className="eyebrow">HASIL ANALISIS AKADEMIK</span>
            <h1>Bidang yang paling sesuai dengan potensimu</h1>
            <p>
            Rekomendasi ini disusun dari pola nilai, minat akademik,
            dan aktivitasmu.
            </p>
        </section>

        <div className="major-layout">
            <section className="major-list">
            {majors.map((major, index) => (
                <button
                type="button"
                key={major.name}
                className={`major-result card ${
                    selected === index ? "selected" : ""
                }`}
                onClick={() => setSelected(index)}
                >
                <span className="rank">0{index + 1}</span>

                <div className={`major-icon ${major.color}`}>
                    <Icon
                    name={
                        index === 0
                        ? "spark"
                        : index === 1
                            ? "chart"
                            : "building"
                    }
                    />
                </div>

                <div className="major-copy">
                    <small>{major.field}</small>
                    <h3>{major.name}</h3>
                    <p>{major.desc}</p>

                    <div className="match-bar">
                    <i style={{ width: `${major.score}%` }} />
                    </div>
                </div>

                <div className="match-score">
                    <strong>{major.score}%</strong>
                    <span>Sangat cocok</span>
                </div>
                </button>
            ))}
            </section>

            <aside className="card influence-card">
            <CardHead
                title="Pengaruh Mata Pelajaran"
                subtitle={`Faktor utama untuk ${selectedMajor.name}`}
            />

            {subjectInfluences.map((subject, index) => (
                <Progress
                key={subject.label}
                label={subject.label}
                value={subject.value}
                color={
                    index === 0
                    ? "purple"
                    : index === 1
                        ? "mint"
                        : "peach"
                }
                />
            ))}

            <div className="insight-box">
                <Icon name="spark" size={19} />
                <p>
                <strong>Insight untukmu</strong>
                Konsistensi nilai Informatika dan Matematika menjadi
                faktor terkuat dalam rekomendasi demonstrasi ini.
                </p>
            </div>
            </aside>
        </div>

        <section className="card comparison-card">
            <CardHead
            title="Perbandingan Tingkat Kecocokan"
            subtitle="Visualisasi tiga rekomendasi teratas"
            />

            <div className="bar-chart">
            {majors.map((major) => (
                <div key={major.name}>
                <span>{major.name}</span>
                <div>
                    <i
                    style={{
                        height: `${major.score * 1.7}px`,
                    }}
                    />
                    <b>{major.score}%</b>
                </div>
                </div>
            ))}
            </div>
        </section>

        <div className="disclaimer">
            <Icon name="info" size={18} />
            <span>
            Prediksi merupakan hasil analisis berbasis data dan
            bukan jaminan kecocokan atau penerimaan.
            Seluruh skor pada prototipe ini adalah{" "}
            <strong>data demonstrasi</strong>.
            </span>
        </div>
        </>
    );
}