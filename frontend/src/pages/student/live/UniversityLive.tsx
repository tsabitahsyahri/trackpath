import { useMemo, useState } from "react";
import { Icon } from "../../../components/ui/Shared";
import { recommendUniversities } from "../../../lib/api";
import { useReady } from "../../../lib/session";
import { useAsync } from "../../../lib/useAsync";
import { Disclaimer, ErrorBox, Loading } from "./Notice";
import "../University.css";

const SITES: Record<string, string> = {
  UNAIR: "https://unair.ac.id", ITS: "https://www.its.ac.id", UB: "https://ub.ac.id", UNESA: "https://www.unesa.ac.id",
  UI: "https://www.ui.ac.id", ITB: "https://itb.ac.id", UGM: "https://ugm.ac.id", IPB: "https://ipb.ac.id", UNDIP: "https://www.undip.ac.id",
};
const COLORS = ["yellow", "blue", "purple", "mint"];

export default function UniversityLive() {
  const { userId } = useReady();
  const { data, loading, error, reload } = useAsync(() => recommendUniversities(userId), [userId]);
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");

  const cities = useMemo(() => Array.from(new Set((data?.programs ?? []).map((p) => p.city))).sort(), [data]);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.programs ?? []).filter(
      (p) => (!city || p.city === city) && (!q || `${p.program} ${p.university} ${p.university_abbr}`.toLowerCase().includes(q)),
    );
  }, [data, query, city]);

  if (loading) return <Loading text="Mencari program studi yang cocok..." />;
  if (error || !data) return <ErrorBox message={error ?? "Hasil belum tersedia."} onRetry={reload} />;

  return (
    <>
      <section className="result-hero">
        <span className="eyebrow">REKOMENDASI PROGRAM STUDI</span>
        <h1>Program studi dan kampus yang mirip dengan profilmu</h1>
        <p>{data.note}</p>
      </section>

      <section className="card filter-card">
        <div className="search-large">
          <Icon name="search" size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari program studi atau kampus..." />
        </div>
        <label className="select-big">
          <span>Kota</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">Semua kota</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </section>

      <div className="list-heading"><h2>{list.length} program</h2></div>
      {list.length === 0 && <p className="muted">Tidak ada program yang sesuai pencarian.</p>}

      {list.map((p, i) => (
        <article className="card university-card" key={`${p.university_abbr}-${p.program}`}>
          <div className="uni-rank">{String(i + 1).padStart(2, "0")}</div>
          <div className={`uni-logo ${COLORS[i % COLORS.length]}`}>{p.university_abbr}</div>
          <div className="uni-info">
            <span>PERGURUAN TINGGI NEGERI</span>
            <h3>{p.program} ({p.degree})</h3>
            <p>{p.university} · {p.city}</p>
            {p.limited_data && <small className="alumni-note">Data program ini terbatas, anggap sebagai gambaran awal.</small>}
          </div>
          <div className="uni-actions">
            {SITES[p.university_abbr] && (
              <a className="btn secondary" href={SITES[p.university_abbr]} target="_blank" rel="noopener noreferrer">Situs resmi</a>
            )}
          </div>
        </article>
      ))}

      <p className="muted">Informasi jalur masuk, daya tampung, dan biaya belum tersedia; cek situs resmi kampus.</p>
      <Disclaimer text={data.disclaimer} />
    </>
  );
}
