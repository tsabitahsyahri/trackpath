import { useState } from "react";
import { Icon } from "../../../components/ui/Shared";
import CardHead from "../../../components/ui/CardHead";
import type { AppPage } from "../../../types/navigation";
import { predictStudyProgram } from "../../../lib/api";
import { useReady } from "../../../lib/session";
import { useAsync } from "../../../lib/useAsync";
import { BAND_NOTE, BAND_WIDTH, CLUSTER_COLORS, CLUSTER_DESC, isNegative } from "../../../lib/bands";
import { Disclaimer, ErrorBox, Loading } from "./Notice";

export default function MajorPredictionLive({ navigate }: { navigate: (p: AppPage) => void }) {
  const { userId } = useReady();
  const { data, loading, error, reload } = useAsync(() => predictStudyProgram(userId), [userId]);
  const [selected, setSelected] = useState(0);

  if (loading) return <Loading text="Menganalisis nilaimu..." />;
  if (error || !data) {
    return (
      <>
        <ErrorBox message={error ?? "Hasil belum tersedia."} onRetry={reload} />
        <button type="button" className="btn primary" onClick={() => navigate("academic")}>Isi nilai rapor</button>
      </>
    );
  }

  const shown = data.recommended;
  const sel = shown[Math.min(selected, shown.length - 1)];

  return (
    <>
      <section className="result-hero">
        <span className="eyebrow">HASIL ANALISIS AKADEMIK</span>
        <h1>{data.uncertain ? "Hasilmu belum menunjukkan satu bidang yang menonjol" : "Bidang yang paling sesuai dengan pola nilaimu"}</h1>
        <p>Rekomendasi disusun dari pola nilai rapor {data.semesters_used} semester.</p>
      </section>

      {(data.low_data || data.near_tie || data.uncertain) && (
        <div className="self-assessment-note">
          <Icon name="info" size={19} />
          <div>
            <strong>Catatan hasil</strong>
            <span>
              {data.low_data && "Data nilaimu baru sedikit (kurang dari 3 semester), jadi hasil bisa berubah saat nilai bertambah. "}
              {data.near_tie && "Beberapa bidang nilainya berdekatan; pertimbangkan semuanya. "}
              {data.uncertain && "Pola nilaimu belum cukup jelas untuk merekomendasikan beberapa bidang sekaligus."}
            </span>
          </div>
          <button type="button" className="btn secondary" onClick={() => navigate("academic")}>Lengkapi nilai</button>
        </div>
      )}

      <div className="major-layout">
        <section className="major-list">
          {shown.map((c, i) => (
            <button
              type="button"
              key={c.cluster_code}
              className={`major-result card ${selected === i ? "selected" : ""}`}
              onClick={() => setSelected(i)}
            >
              <span className="rank">0{c.rank}</span>
              <div className={`major-icon ${CLUSTER_COLORS[i % 3]}`}>
                <Icon name={i === 0 ? "spark" : i === 1 ? "chart" : "building"} />
              </div>
              <div className="major-copy">
                <h3>{c.cluster_name}</h3>
                <p>{CLUSTER_DESC[c.cluster_code]}</p>
                <div className="match-bar"><i style={{ width: `${BAND_WIDTH[c.band]}%` }} /></div>
              </div>
              <div className="match-score"><strong>{c.band}</strong></div>
            </button>
          ))}
        </section>

        <aside className="card influence-card">
          <CardHead title="Cara membaca hasil" subtitle={sel.cluster_name} />
          <p>{BAND_NOTE[sel.band]}</p>
          <div className="insight-box">
            <Icon name="spark" size={19} />
            <p>
              <strong>Ini bukan peluang diterima</strong>
              Tingkat kecocokan menunjukkan seberapa mirip pola nilaimu dengan pola siswa pada bidang tersebut, bukan peluang lolos seleksi.
            </p>
          </div>
        </aside>
      </div>

      <section className="card comparison-card">
        <CardHead title="Semua Bidang" subtitle="Tingkat kecocokan relatif pada 9 rumpun" />
        <div>
          {data.all_clusters.map((c) => (
            <div key={c.cluster_code} className="progress-row">
              <div><span>{c.cluster_name}</span><b>{c.band}</b></div>
              <div className="progress-track">
                <i className={isNegative(c.band) ? "" : "purple"} style={{ width: `${BAND_WIDTH[c.band]}%`, background: isNegative(c.band) ? "#c9c4d6" : undefined }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ display: "flex", gap: 12, margin: "12px 0" }}>
        <button type="button" className="btn primary" onClick={() => navigate("university")}>Lihat rekomendasi kampus</button>
        <button type="button" className="btn secondary" onClick={() => navigate("career")}>Pilih target karier</button>
      </div>
      <Disclaimer text={data.disclaimer} />
    </>
  );
}
