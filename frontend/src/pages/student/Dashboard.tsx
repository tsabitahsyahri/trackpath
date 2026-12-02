import { Icon } from "../../components/ui/Shared";
import CardHead from "../../components/ui/CardHead";
import StatCard from "../../components/ui/StatCard";
import LineChart from "../../components/ui/LineChart";
import type { AppPage } from "../../types/navigation";

export default function Dashboard({
    navigate,
    dataComplete,
}: {
    navigate: (p: AppPage) => void;
    dataComplete: boolean;
    }) {
    return (
        <>
        <div className="welcome-banner">
            <div>
            <span className="eyebrow">SENIN, 10 FEBRUARI 2025</span>
            <h1>Selamat datang kembali, Alya!</h1>
            <p>
                Potensimu terus berkembang. Yuk, lanjutkan langkah menuju masa depan yang kamu impikan.
            </p>
            <span className="welcome-school">SMAN 8 Jakarta · XII IPA 1</span>
            <button className="btn primary" onClick={() => navigate("academic")}>
                Lanjutkan Analisis <Icon name="arrow" size={18} />
            </button>
            </div>
            <div className="banner-art">
            <div className="orbit o1" />
            <div className="orbit o2" />
            <div className="book-shape">
                <span />
                <span />
                <span />
            </div>
            <Icon name="spark" size={34} />
            </div>
        </div>

        <div className="stat-grid">
            <StatCard
            icon="book"
            color="purple"
            label="Rata-rata Nilai"
            value="87,4"
            detail="+2,8 dari semester lalu"
            />
            <StatCard
            icon="chart"
            color="peach"
            label="Tren Akademik"
            value="+3,2%"
            detail="Meningkat dalam 5 semester"
            />
            <StatCard
            icon="check"
            color="mint"
            label="Semester Selesai"
            value="5/5"
            detail="Data akademik lengkap"
            />
        </div>

<div className="dashboard-main-grid">
    <div className="dashboard-left">
        <section className="card performance-card">            <CardHead
            title="Perkembangan Akademik"
            subtitle="Rata-rata nilai per semester"
            action="Lihat detail"
            onClick={() => navigate("academic")}
            />
            <div className="chart-summary">
                <strong>87,4</strong>
                <span>Rata-rata saat ini</span>
                <b>+3,2%</b>
            </div>
            <LineChart />
        </section>
    </div>

<div className="dashboard-right">
    <section className="card prediction-card">    <CardHead
        title="Rekomendasi Studi Untukmu"
        subtitle="Program studi dan universitas yang sesuai"
    />

    {dataComplete ? (
        <>
        <div className="major-feature">
            <div className="major-rank">01</div>

            <div>
            <span>REKOMENDASI UTAMA</span>
            <h3>Sistem Informasi</h3>
            <p>Bidang Komputer & Teknologi</p>
            </div>

            <div className="score-ring">
                <span
                        className="score-ring-value"
                        style={{ fontSize: "18px" }}
                    >
                        92<small>%</small>
                </span>
            </div>
        </div>

        <div className="study-campus-heading">
            <strong>Universitas yang Sesuai</strong>
            <button onClick={() => navigate("university")}>
            Lihat semua
            <Icon name="chevron" size={15} />
            </button>
        </div>

        {[
            ["UNAIR", "Universitas Airlangga", "Surabaya"],
            ["UB", "Universitas Brawijaya", "Malang"],
            ["BINUS", "BINUS University", "Jakarta"],
        ].map((u, i) => (
            <div className="campus-row" key={u[0]}>
            <div className={`campus-logo c${i}`}>
                {u[0]}
            </div>

            <div>
                <strong>{u[1]}</strong>
                <span>Sistem Informasi · {u[2]}</span>
            </div>

            <Icon name="chevron" size={17} />
            </div>
        ))}
        </>
    ) : (
        <div className="friendly-empty-state">
        <span>
            <Icon name="book" size={25} />
        </span>

        <strong>Lengkapi data akademikmu</strong>
        <p>
            Rekomendasi akan tampil setelah seluruh
            nilai wajib terisi.
        </p>

        <button onClick={() => navigate("academic")}>
            Isi Data Akademik
        </button>
        </div>
    )}
    </section>

<section className="card skill-preview career-compact">
    <CardHead
        title="Kesiapan Karier"
        subtitle="Target: Data Scientist"
        action="Analisis lengkap"
        onClick={() => navigate("skills")}
    />

    <div className="career-mini-overview">
        <div className="career-readiness-score">74%</div>

        <div className="career-readiness-description">
        <strong>Cukup siap</strong>
        <p>Kembangkan keterampilan untuk mencapai target kariermu.</p>
        </div>
    </div>

    <div className="career-skill-section">
        <strong>Keterampilan yang Perlu Dikembangkan</strong>

        <div className="career-skill-badges">
        {[
            { name: "Python Programming", color: "purple" },
            { name: "Statistika", color: "mint" },
            { name: "Komunikasi", color: "peach" },
        ].map((skill) => (
            <span
            key={skill.name}
            className={`career-skill-badge ${skill.color}`}
            >
            <Icon name="spark" size={15} />
            {skill.name}
            </span>
        ))}
        </div>
    </div>
    </section>
        </div>
</div>
        <div className="disclaimer">
            <Icon name="info" size={18} />
            <span>
            <strong>Catatan:</strong> Hasil prediksi ditampilkan sebagai data demonstrasi untuk
            mendukung eksplorasi, bukan keputusan atau prediksi dunia nyata yang terverifikasi.
            </span>
        </div>
        </>
    );
}