import { useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../../components/ui/Shared";
import "./University.css";

const universities = [
    {
        abbr: "UI",
        name: "Universitas Indonesia",
        city: "Depok, Jawa Barat",
        major: "Teknologi Informasi",
        score: 90,
        path: "SNBT · Mandiri",
        color: "yellow",
        alumni: "18 alumni sekolah pada bidang teknologi",
    },
    {
        abbr: "ITB",
        name: "Institut Teknologi Bandung",
        city: "Bandung, Jawa Barat",
        major: "Sistem dan Teknologi Informasi",
        score: 88,
        path: "SNBP · SNBT",
        color: "blue",
        alumni: "12 alumni sekolah pada rumpun STEI",
    },
    {
        abbr: "UGM",
        name: "Universitas Gadjah Mada",
        city: "Sleman, Yogyakarta",
        major: "Teknologi Informasi",
        score: 86,
        path: "SNBT · UM UGM",
        color: "purple",
        alumni: "15 alumni sekolah pada bidang terkait",
    },
    {
        abbr: "ITS",
        name: "Institut Teknologi Sepuluh Nopember",
        city: "Surabaya, Jawa Timur",
        major: "Teknologi Informasi",
        score: 84,
        path: "SNBP · SNBT",
        color: "mint",
        alumni: "9 alumni sekolah pada bidang teknologi",
    },
];

const officialWebsites: Record<string, string> = {
  UI: "https://www.ui.ac.id/",
  ITB: "https://itb.ac.id/",
  UGM: "https://ugm.ac.id/",
  ITS: "https://www.its.ac.id/",
};

export default function University() {
    const [location, setLocation] = useState("Semua Lokasi");
    const [program, setProgram] = useState("Semua Program Studi");
    const [pathway, setPathway] = useState("Semua Jalur");
    const [query, setQuery] = useState("");
    const [modal, setModal] = useState<(typeof universities)[number] | null>(null);
    const [sort, setSort] = useState("Kecocokan Tertinggi");

    const filtered = universities
        .filter(
        (university) =>
            (location === "Semua Lokasi" ||
            university.city.includes(location)) &&
            (program === "Semua Program Studi" ||
            university.major.includes(program)) &&
            (pathway === "Semua Jalur" ||
            university.path.includes(pathway)) &&
            university.name.toLowerCase().includes(query.toLowerCase()),
        )
        .sort((a, b) =>
        sort === "Kecocokan Terendah"
            ? a.score - b.score
            : b.score - a.score,
        );

    return (
        <>
        <section className="card filter-card">
            <div className="search-large">
            <Icon name="search" />
            <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari nama universitas..."
            />
            </div>

            <label>
            <span>Lokasi</span>
            <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
            >
                <option>Semua Lokasi</option>
                <option>Jawa Barat</option>
                <option>Yogyakarta</option>
                <option>Jawa Timur</option>
            </select>
            </label>

            <label>
            <span>Program Studi</span>
            <select
                value={program}
                onChange={(event) => setProgram(event.target.value)}
            >
                <option>Semua Program Studi</option>
                <option>Teknologi Informasi</option>
                <option>Sistem dan Teknologi Informasi</option>
            </select>
            </label>

            <label>
            <span>Jalur Masuk</span>
            <select
                value={pathway}
                onChange={(event) => setPathway(event.target.value)}
            >
                <option>Semua Jalur</option>
                <option>SNBP</option>
                <option>SNBT</option>
                <option>Mandiri</option>
            </select>
            </label>
        </section>

        <div className="list-heading">
            <div>
            <h2>{filtered.length} kampus direkomendasikan</h2>
            <p>Diurutkan berdasarkan kecocokan profilmu</p>
            </div>

            <div className="university-list-actions">
            <label className="btn secondary">
                <Icon name="filter" size={17} />
                <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Urutkan kampus"
                >
                <option>Kecocokan Tertinggi</option>
                <option>Kecocokan Terendah</option>
                </select>
            </label>
            </div>
        </div>

        <div className="university-list">
            {filtered.map((university, index) => (
            <article
                className="card university-card"
                key={university.abbr}
            >
                <div className="uni-rank">0{index + 1}</div>

                <div className={`uni-logo ${university.color}`}>
                {university.abbr}
                </div>

                <div className="uni-info">
                <span>PERGURUAN TINGGI NEGERI</span>
                <h3>{university.name}</h3>
                <p>{university.city}</p>

                <div className="uni-tags">
                    <span>{university.major}</span>
                    <span>{university.path}</span>
                </div>

                <small className="alumni-note">
                    {university.alumni}
                </small>
                </div>

                <div className="uni-score">
                <strong>{university.score}%</strong>
                <span>Kecocokan</span>
                </div>

<div className="uni-actions">
  <button
    type="button"
    className="btn secondary"
    onClick={() => setModal(university)}
  >
    Lihat Detail
  </button>
</div>
            </article>
            ))}
        </div>

        {filtered.length === 0 && (
            <div className="card friendly-empty-state">
            <Icon name="search" size={25} />
            <strong>Tidak ada kampus yang cocok dengan filter</strong>
            <p>Coba ubah lokasi, jurusan, atau kata kunci pencarian.</p>
            <button
                type="button"
                onClick={() => {
                setLocation("Semua Lokasi");
                setProgram("Semua Program Studi");
                setPathway("Semua Jalur");
                setQuery("");
                }}
            >
                Reset Filter
            </button>
            </div>
        )}

        <div className="disclaimer">
            <Icon name="info" size={18} />
            <span>
            Informasi kampus dan jalur masuk pada prototipe ini
            adalah <strong>data demonstrasi</strong>.
            Selalu verifikasi melalui situs resmi universitas.
            </span>
        </div>


{modal &&
  createPortal(
    <div
      className="university-detail-overlay"
      onClick={() => setModal(null)}
    >
      <div
        className="university-detail-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="university-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="university-detail-close"
          onClick={() => setModal(null)}
          aria-label="Tutup detail universitas"
        >
          ×
        </button>

        <header className="university-detail-header">
          <div className={`uni-logo ${modal.color}`}>
            {modal.abbr}
          </div>

          <div className="university-detail-identity">
            <span className="university-detail-eyebrow">
              DETAIL REKOMENDASI
            </span>
            <h2 id="university-detail-title">{modal.name}</h2>
            <p>{modal.city}</p>
            <span className="university-detail-major">
              {modal.major}
            </span>
          </div>

          <div className="university-detail-score">
            <strong>{modal.score}%</strong>
            <span>Kecocokan profil</span>
          </div>
        </header>

        <section className="university-detail-section">
          <h3>Mengapa kampus ini direkomendasikan?</h3>
          <p className="university-detail-intro">
            Berikut faktor yang dapat digunakan untuk
            mengevaluasi kesesuaian profilmu dengan
            program studi pilihan.
          </p>

          <div className="university-detail-reasons">
            <div className="university-detail-reason">
              <div className="university-reason-icon academic">
                <Icon name="book" size={19} />
              </div>

              <div>
                <strong>Nilai Akademik</strong>
                <p>
                  Nilai Matematika, Informatika, dan
                  mata pelajaran terkait dapat menjadi
                  pertimbangan untuk bidang teknologi.
                </p>
                <span>
                  Analisis nilai individual belum tersedia.
                </span>
              </div>
            </div>

            <div className="university-detail-reason">
              <div className="university-reason-icon activity">
                <Icon name="spark" size={19} />
              </div>

              <div>
                <strong>Prestasi & Ekstrakurikuler</strong>
                <p>
                  Pengalaman organisasi, perlombaan, atau
                  kegiatan teknologi dapat membantu
                  menunjukkan minat dan pengalaman siswa.
                </p>
                <span>
                  Relevansi prestasi individual belum dinilai.
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="university-detail-section">
          <h3>Evaluasi Jalur Masuk</h3>
          <p className="university-detail-intro">
            Informasi awal mengenai jalur seleksi yang
            tercantum pada data kampus.
          </p>

          <div className="university-pathway-list">
            {modal.path.split(" · ").map((path) => (
              <div className="university-pathway-item" key={path}>
                <div className="university-pathway-heading">
                <strong>{path}</strong>
                <span className="university-pathway-status">
                    Belum dievaluasi
                </span>
                </div>

                <p>
                  {path === "SNBP"
                    ? "Perlu meninjau rapor, prestasi, kelayakan siswa, dan persyaratan resmi."
                    : path === "SNBT"
                      ? "Evaluasi kesiapan memerlukan hasil atau simulasi UTBK."
                      : "Periksa persyaratan, jadwal, serta ketentuan seleksi resmi universitas."}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="university-detail-section">
          <h3>Langkah Selanjutnya</h3>

          <div className="university-next-step">
            <Icon name="info" size={19} />
            <p>
              Periksa persyaratan program studi dan jalur
              masuk melalui website resmi universitas.
              Diskusikan strategi pendaftaran dengan Guru BK.
            </p>
          </div>
        </section>

        <footer className="university-detail-footer">
          <p>
            Skor kecocokan adalah data demonstrasi,
            bukan persentase peluang diterima.
          </p>

          {officialWebsites[modal.abbr] && (
            <a
              href={officialWebsites[modal.abbr]}
              target="_blank"
              rel="noopener noreferrer"
              className="university-official-link"
            >
              Website Resmi
              <Icon name="arrow" size={16} />
            </a>
          )}
        </footer>
      </div>
    </div>,
    document.body
  )}
        </>
    );
}