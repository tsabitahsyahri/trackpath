import { useState } from "react";
import { Icon } from "../../components/ui/Shared";
import CardHead from "../../components/ui/CardHead";
import type { AppPage } from "../../types/navigation";

type CareerProps = {
    navigate: (page: AppPage) => void;
};

const careerInfo: Record<
    string,
    {
        description: string;
        skills: string[];
        category: string;
    }
> = {
    "Data Scientist": {
        description:
        "Profesional yang mengolah dan menganalisis data untuk menghasilkan insight dan mendukung keputusan bisnis.",
        skills: [
        "Analisis Data",
        "Machine Learning",
        "Statistika",
        "Komunikasi",
        ],
        category: "TEKNOLOGI & ANALITIK",
    },
    "UI/UX Designer": {
        description:
        "Profesional yang merancang pengalaman digital agar intuitif, berguna, dan menyenangkan bagi pengguna.",
        skills: [
        "Riset Pengguna",
        "Prototyping",
        "Desain Visual",
        "Komunikasi",
        ],
        category: "DESAIN & TEKNOLOGI",
    },
    "Software Engineer": {
        description:
        "Profesional yang merancang, membangun, dan memelihara perangkat lunak berskala besar.",
        skills: [
        "Pemrograman",
        "Algoritma",
        "Problem Solving",
        "Kolaborasi",
        ],
        category: "TEKNOLOGI & PENGEMBANGAN",
    },
    "Data Analyst": {
        description:
        "Profesional yang menerjemahkan data menjadi informasi praktis untuk mendukung keputusan organisasi.",
        skills: [
        "Analisis Data",
        "SQL",
        "Visualisasi Data",
        "Komunikasi",
        ],
        category: "DATA & ANALITIK",
    },
    "Digital Marketing Specialist": {
        description:
        "Profesional yang merancang dan mengukur strategi pemasaran melalui kanal digital.",
        skills: [
        "Strategi Konten",
        "Analitik Digital",
        "SEO",
        "Komunikasi",
        ],
        category: "PEMASARAN DIGITAL",
    },
    "Business Analyst": {
        description:
        "Profesional yang menganalisis kebutuhan bisnis dan menjembatani proses dengan solusi teknologi.",
        skills: [
        "Analisis Bisnis",
        "Pemodelan Proses",
        "Komunikasi",
        "Problem Solving",
        ],
        category: "BISNIS & MANAJEMEN",
    },
};

export default function Career({ navigate }: CareerProps) {
    const [career, setCareer] = useState("Data Scientist");
    const [careerSearch, setCareerSearch] = useState("");

    const selectedCareer = careerInfo[career];

    const filteredCareers = Object.keys(careerInfo).filter((name) =>
        name.toLowerCase().includes(careerSearch.toLowerCase()),
    );

    return (
        <div className="career-page">
        <section className="career-hero card">
            <div className="career-art">
            <Icon name="target" size={54} />
            <span />
            </div>

            <div>
            <span className="eyebrow">
                LANGKAH MENUJU MASA DEPAN
            </span>
            <h1>Karier apa yang ingin kamu capai?</h1>
            <p>
                Pilih karier target untuk mengetahui keterampilan
                yang sudah kamu miliki dan yang masih perlu dikembangkan.
            </p>
            </div>
        </section>

        <div className="career-layout">
            <section className="card career-selector">
            <CardHead
                title="Pilih Target Karier"
                subtitle="Kamu dapat mengubah pilihan kapan saja"
            />

            <div className="search-large career-search">
                <Icon name="search" size={18} />
                <input
                value={careerSearch}
                onChange={(event) =>
                    setCareerSearch(event.target.value)
                }
                placeholder="Cari pilihan karier..."
                />
            </div>

            <label className="select-big">
                <span>Karier Pilihan</span>
                <select
                value={career}
                onChange={(event) => {
                    setCareer(event.target.value);
                    setCareerSearch("");
                }}
                >
                {!filteredCareers.includes(career) && (
                    <option value={career}>{career}</option>
                )}

                {filteredCareers.map((name) => (
                    <option value={name} key={name}>
                    {name}
                    </option>
                ))}
                </select>
            </label>

            {filteredCareers.length === 0 && (
                <p className="muted">
                Tidak ada karier yang sesuai dengan pencarian.
                </p>
            )}

            <div className="career-description">
                <div className="career-symbol">
                <Icon name="chart" />
                </div>

                <div>
                <span>{selectedCareer.category}</span>
                <h2>{career}</h2>
                <p>{selectedCareer.description}</p>
                </div>
            </div>

            <h3>Keterampilan utama</h3>

            <div className="chip-list">
                {selectedCareer.skills.map((skill) => (
                <button
                    type="button"
                    className="selected"
                    key={skill}
                >
                    {skill}
                </button>
                ))}
            </div>
            </section>

            <aside className="card process-card">
            <CardHead title="Bagaimana analisis bekerja?" />

            {[
                {
                number: "1",
                title: "Profilmu dianalisis",
                description:
                    "Nilai, minat, dan kegiatanmu menjadi dasar analisis.",
                },
                {
                number: "2",
                title: "Dibandingkan dengan kebutuhan industri",
                description:
                    "Kami memetakan skill umum yang dibutuhkan.",
                },
                {
                number: "3",
                title: "Rencana belajar disusun",
                description:
                    "Dapatkan prioritas dan rekomendasi kegiatan.",
                },
            ].map((step) => (
                <div className="process-step" key={step.number}>
                <span>{step.number}</span>

                <div>
                    <strong>{step.title}</strong>
                    <p>{step.description}</p>
                </div>
                </div>
            ))}

            <div className="demo-note">
                <Icon name="info" size={17} />
                Analisis menggunakan data demonstrasi untuk
                tujuan eksplorasi pendidikan.
            </div>
            </aside>
        </div>
        </div>
    );
}