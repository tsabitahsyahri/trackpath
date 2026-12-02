import { useMemo, useState, type FormEvent } from "react";
import RegistrationFlow from "./components/RegistrationFlow";
import Shell from "./components/layout/Shell";
import { Icon, Logo } from "./components/ui/Shared";
import CardHead from "./components/ui/CardHead";
import StatCard from "./components/ui/StatCard";
import Progress from "./components/ui/Progress";
import LineChart from "./components/ui/LineChart";
import type { Role, AppPage } from "./types/navigation";
import type { Activity } from "./types/student";
import Dashboard from "./pages/student/Dashboard";
import Profile from "./pages/student/Profile";
import Academic from "./pages/student/Academic";
import MajorPrediction from "./pages/student/MajorPrediction";
import University from "./pages/student/University";
import Career from "./pages/student/Career";
import Skills from "./pages/student/Skills";

type AuthPage =
  | "landing"
  | "login"
  | "choose-role"
  | "register-student"
  | "request-counselor"
  | "counselor-submitted"
  | "pending"
  | "rejected";

function Field({
  label,
  placeholder,
  type = "text",
  defaultValue,
  optional = false,
}: {
  label: string;
  placeholder?: string;
  type?: string;
  defaultValue?: string;
  optional?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        defaultValue={defaultValue}
        required={!optional}
      />
    </label>
  );
}

function PasswordField({ label, placeholder }: { label: string; placeholder: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field password-field">
      <span>{label}</span>
      <div>
        <input type={visible ? "text" : "password"} placeholder={placeholder} required />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        >
          <Icon name="eye" size={17} />
        </button>
      </div>
    </label>
  );
}

function LandingPage({ setPage }: { setPage: (page: AuthPage) => void }) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="landing-page">
      <nav className="landing-nav">
        <button className="landing-logo" onClick={() => scrollTo("beranda")}>
          <Logo />
        </button>
        <div className="landing-links">
          <button onClick={() => scrollTo("beranda")}>Beranda</button>
          <button onClick={() => scrollTo("fitur")}>Fitur</button>
          <button onClick={() => scrollTo("untuk-siapa")}>Untuk Siapa</button>
          <button onClick={() => scrollTo("tentang")}>Tentang Kami</button>
        </div>
        <div className="landing-actions">
          <button className="landing-login" onClick={() => setPage("login")}>
            Masuk
          </button>
          <button className="btn primary" onClick={() => setPage("register-student")}>
            Mulai Sekarang <Icon name="arrow" size={17} />
          </button>
        </div>
      </nav>

      <section className="landing-hero" id="beranda">
        <div className="hero-blob hero-blob-blue" />
        <div className="hero-blob hero-blob-mint" />
        <div className="hero-blob hero-blob-pink" />
        <div className="landing-hero-copy">
          <span className="landing-kicker">
            <Icon name="spark" size={16} /> PLATFORM EKSPLORASI MASA DEPAN
          </span>
          <h1>
            Kenali potensimu.
            <br />
            <em>Temukan jalanmu.</em>
          </h1>
          <p>
            TrackPath membantu siswa SMA menentukan pilihan pendidikan tinggi berdasarkan
            perkembangan akademik, rekomendasi universitas, dan kebutuhan keterampilan dunia kerja.
          </p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => setPage("register-student")}>
              Mulai Jelajahi <Icon name="arrow" size={18} />
            </button>
            <button className="btn landing-secondary" onClick={() => scrollTo("fitur")}>
              Pelajari Fitur
            </button>
          </div>
          <div className="hero-trust">
            <div className="trust-avatars">
              <span>AN</span>
              <span>BR</span>
              <span>CM</span>
            </div>
            <p>
              <strong>Eksplorasi lebih terarah</strong>
              Dibuat untuk siswa dan pendamping sekolah
            </p>
          </div>
        </div>
        <div className="hero-previews" aria-label="Pratinjau fitur TrackPath">
          <article className="preview-card preview-major">
            <div className="preview-card-head">
              <span className="preview-icon purple">
                <Icon name="spark" />
              </span>
              <span className="preview-label">PREDIKSI AI</span>
            </div>
            <h3>Prediksi Program Studi</h3>
            <p>Teknologi Informasi</p>
            <div className="preview-score">
              <div>
                <i style={{ width: "92%" }} />
              </div>
              <strong>92%</strong>
            </div>
          </article>
          <article className="preview-card preview-university">
            <div className="preview-card-head">
              <span className="preview-icon blue">
                <Icon name="building" />
              </span>
              <span className="preview-label">KAMPUS PILIHAN</span>
            </div>
            <h3>Rekomendasi Universitas</h3>
            <div className="preview-campus">
              <span>UI</span>
              <div>
                <strong>Universitas Indonesia</strong>
                <small>Depok · Kecocokan 90%</small>
              </div>
            </div>
            <div className="preview-campus">
              <span>ITB</span>
              <div>
                <strong>Institut Teknologi Bandung</strong>
                <small>Bandung · Kecocokan 88%</small>
              </div>
            </div>
          </article>
          <article className="preview-card preview-skill">
            <div className="preview-card-head">
              <span className="preview-icon mint">
                <Icon name="chart" />
              </span>
              <span className="preview-label">TARGET KARIER</span>
            </div>
            <h3>Analisis Skill Gap</h3>
            <div className="preview-readiness">
              <strong>74%</strong>
              <span>Kesiapan Data Scientist</span>
            </div>
          </article>
        </div>
      </section>

      <section className="landing-section features-section" id="fitur">
        <div className="section-intro">
          <span className="landing-kicker">FITUR UTAMA</span>
          <h2>
            Satu platform, <em>banyak kemungkinan.</em>
          </h2>
          <p>Dari mengenali potensi hingga menyusun langkah pertama menuju karier impian.</p>
        </div>
        <div className="landing-feature-grid">
          {[
            {
              icon: "spark",
              index: "01",
              title: "Temukan Program Studi",
              desc: "Jelajahi rekomendasi bidang studi berdasarkan perkembangan nilai akademikmu.",
              className: "feature-purple",
            },
            {
              icon: "building",
              index: "02",
              title: "Jelajahi Universitas",
              desc: "Temukan rekomendasi perguruan tinggi berdasarkan kesamaan profil dengan data historis alumni.",
              className: "feature-blue",
            },
            {
              icon: "target",
              index: "03",
              title: "Siapkan Karier Impian",
              desc: "Kenali keterampilan yang dibutuhkan dan langkah pembelajaran yang bisa kamu mulai.",
              className: "feature-mint",
            },
          ].map((feature) => (
            <article className={`landing-feature-card ${feature.className}`} key={feature.title}>
              <span className="feature-index">{feature.index}</span>
              <div className="feature-icon">
                <Icon name={feature.icon} size={27} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
              <button onClick={() => setPage("register-student")}>
                Jelajahi fitur <Icon name="arrow" size={16} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section steps-section" id="tentang">
        <div className="section-intro">
          <span className="landing-kicker">CARA KERJA</span>
          <h2>
            Tiga langkah menuju <em>masa depanmu.</em>
          </h2>
        </div>
        <div className="landing-stepper">
          {[
            [
              "01",
              "book",
              "Lengkapi Profil Akademik",
              "Masukkan nilai semester, minat, dan aktivitasmu.",
            ],
            [
              "02",
              "spark",
              "Dapatkan Rekomendasi",
              "Lihat bidang studi dan kampus yang relevan untuk dieksplorasi.",
            ],
            [
              "03",
              "target",
              "Eksplorasi Skill Karier",
              "Kenali skill prioritas dan susun langkah belajarmu.",
            ],
          ].map((step, index) => (
            <article className={`landing-step step-${index + 1}`} key={step[0]}>
              <span className="step-number">{step[0]}</span>
              <div className="step-icon">
                <Icon name={step[1]} size={25} />
              </div>
              <h3>{step[2]}</h3>
              <p>{step[3]}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section roles-section" id="untuk-siapa">
        <div className="section-intro">
          <span className="landing-kicker">DUA PERAN, SATU TUJUAN</span>
          <h2>TrackPath hadir untuk siapa?</h2>
        </div>
        <div className="role-card-grid">
          <article className="landing-role-card role-student">
            <div className="role-card-icon">
              <Icon name="cap" size={34} />
            </div>
            <span className="role-card-label">UNTUK SISWA</span>
            <h3>Untuk Siswa SMA</h3>
            <p>Jelajahi potensimu, rencanakan masa depanmu.</p>
            <ul>
              <li>
                <Icon name="check" size={16} /> Kelola profil dan perkembangan akademik
              </li>
              <li>
                <Icon name="check" size={16} /> Temukan rekomendasi program studi
              </li>
              <li>
                <Icon name="check" size={16} /> Jelajahi universitas yang sesuai
              </li>
              <li>
                <Icon name="check" size={16} /> Kenali keterampilan untuk karier impian
              </li>
            </ul>
            <button className="role-cta" onClick={() => setPage("register-student")}>
              Daftar sebagai Siswa <Icon name="arrow" size={18} />
            </button>
          </article>
          <article className="landing-role-card role-counselor">
            <div className="role-card-icon">
              <Icon name="school" size={34} />
            </div>
            <span className="role-card-label">UNTUK PENDAMPING</span>
            <h3>Untuk Guru BK</h3>
            <p>Dukung keputusan siswa dengan wawasan berbasis data.</p>
            <ul>
              <li>
                <Icon name="check" size={16} /> Pantau perkembangan akademik siswa
              </li>
              <li>
                <Icon name="check" size={16} /> Tinjau nilai dan kelengkapan data
              </li>
              <li>
                <Icon name="check" size={16} /> Lihat hasil rekomendasi program studi
              </li>
              <li>
                <Icon name="check" size={16} /> Bantu siswa merencanakan pendidikan dan karier
              </li>
            </ul>
            <button className="role-cta" onClick={() => setPage("request-counselor")}>
              Ajukan Akses Guru BK <Icon name="arrow" size={18} />
            </button>
            <small className="role-verification-note">
              Akses Guru BK memerlukan verifikasi untuk menjaga keamanan data siswa.
            </small>
          </article>
        </div>
      </section>

      <section className="landing-final-cta">
        <div className="cta-orb cta-orb-one" />
        <div className="cta-orb cta-orb-two" />
        <span className="landing-kicker">LANGKAH PERTAMAMU</span>
        <h2>Masa depan dimulai dari langkah yang tepat.</h2>
        <p>Mulai kenali potensimu dan buat pilihan pendidikan dengan lebih percaya diri.</p>
        <div>
          <button className="btn cta-primary" onClick={() => setPage("register-student")}>
            Mulai dengan TrackPath <Icon name="arrow" size={18} />
          </button>
          <button className="btn cta-secondary" onClick={() => setPage("login")}>
            Masuk ke Akun
          </button>
        </div>
      </section>

      <footer className="landing-footer">
        <div>
          <Logo />
          <p>Platform eksplorasi pendidikan dan karier untuk generasi masa depan Indonesia.</p>
        </div>
        <div className="footer-links">
          <button onClick={() => scrollTo("fitur")}>Fitur</button>
          <button onClick={() => setPage("register-student")}>Untuk Siswa</button>
          <button onClick={() => setPage("request-counselor")}>Untuk Guru BK</button>
          <button>Kebijakan Privasi</button>
          <button>Ketentuan Penggunaan</button>
        </div>
        <span>© 2025 TrackPath. Prototipe demonstrasi.</span>
      </footer>
    </main>
  );
}

function AuthLayout({
  page,
  setPage,
  onLogin,
}: {
  page: AuthPage;
  setPage: (page: AuthPage) => void;
  onLogin: (role: Role) => void;
}) {
  const [identity, setIdentity] = useState("");
  const [googleOpen, setGoogleOpen] = useState(false);
  const studentRegistration = page === "register-student";
  const counselorRequest = page === "request-counselor";
  const isFormPage = studentRegistration || counselorRequest;

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    const account = identity.trim().toLowerCase();
    if (account.includes("pending") || account.includes("menunggu")) {
      setPage("pending");
    } else if (account.includes("rejected") || account.includes("ditolak")) {
      setPage("rejected");
    } else if (
      account.includes("guru") ||
      account.includes("rina") ||
      account.includes("konselor")
    ) {
      onLogin("counselor");
    } else {
      onLogin("student");
    }
  };

  if (page === "choose-role" || page === "register-student" || page === "request-counselor") {
    return (
      <RegistrationFlow
        page={page}
        setPage={setPage}
      />
    );
  }

  if (page === "counselor-submitted" || page === "pending" || page === "rejected") {
    const submitted = page === "counselor-submitted";
    const rejected = page === "rejected";
    return (
      <main className={`auth-status-page ${rejected ? "status-rejected" : ""}`}>
        <div className="status-blob status-blob-blue" />
        <div className="status-blob status-blob-mint" />
        <button className="status-logo" onClick={() => setPage("landing")}>
          <Logo />
        </button>
        <section className="status-card">
          <div className={`status-symbol ${rejected ? "rejected" : "waiting"}`}>
            <Icon name={rejected ? "info" : submitted ? "check" : "shield"} size={36} />
          </div>
          <span className="mini-pill">
            {rejected ? "STATUS PENGAJUAN" : submitted ? "PENGAJUAN TERKIRIM" : "VERIFIKASI AKUN"}
          </span>
          <h1>
            {rejected
              ? "Pengajuan belum dapat disetujui"
              : submitted
                ? "Pengajuan berhasil dikirim!"
                : "Menunggu Verifikasi"}
          </h1>
          <p>
            {rejected
              ? "Informasi verifikasi belum memenuhi persyaratan. Silakan hubungi dukungan TrackPath atau ajukan kembali dengan data sekolah yang sesuai."
              : submitted
                ? "Kami akan memproses pengajuan akses Anda. Dashboard Guru BK dapat digunakan setelah akun disetujui."
                : "Tim TrackPath sedang meninjau identitas dan afiliasi sekolah Anda. Akses dashboard Guru BK akan aktif setelah pengajuan disetujui."}
          </p>
          {!rejected && (
            <div className="verification-progress">
              <div className="verification-line">
                <i className="complete" />
                <i className={submitted ? "active" : "complete"} />
                <i className={submitted ? "" : "active"} />
              </div>
              <div className="verification-labels">
                <span>
                  <strong>Pengajuan</strong>
                  Data diterima
                </span>
                <span>
                  <strong>Verifikasi</strong>
                  Sedang ditinjau
                </span>
                <span>
                  <strong>Aktivasi</strong>
                  Menunggu
                </span>
              </div>
            </div>
          )}
          <div className="status-explainer">
            <Icon name={rejected ? "info" : "shield"} size={20} />
            <div>
              <strong>{rejected ? "Perlu bantuan?" : "Mengapa perlu diverifikasi?"}</strong>
              <span>
                {rejected
                  ? "Tim dukungan dapat membantu memeriksa informasi sekolah dan dokumen pendukung."
                  : "Verifikasi membantu memastikan akses data siswa hanya diberikan kepada pendamping sekolah yang sah."}
              </span>
            </div>
          </div>
          <div className="status-actions">
            <button className="btn secondary" onClick={() => setPage("landing")}>
              Kembali ke Beranda
            </button>
            <button
              className="btn primary"
              onClick={() => setPage(rejected ? "request-counselor" : "login")}
            >
              {rejected ? "Ajukan Kembali" : "Masuk ke Akun"}
            </button>
          </div>
          <small>
            Status ini merupakan simulasi prototipe. Verifikasi dan otorisasi backend belum
            diimplementasikan.
          </small>
        </section>
      </main>
    );
  }

  return (
    <main className={`auth-page ${isFormPage ? "registration-page" : "login-page"}`}>
      <div className="auth-glow glow-one" />
      <div className="auth-glow glow-two" />
      <div className="auth-shape shape-coral" />
      <div className="auth-shape shape-sky" />
      <div className="auth-shape shape-yellow" />
      <div className="auth-brand">
        <button className="auth-logo-button" onClick={() => setPage("landing")}>
          <Logo />
        </button>
        <div className="auth-copy">
          <span className="eyebrow">KENALI POTENSI. RANCANG MASA DEPAN.</span>
            <h1>
              {page === "login" ? (
                <>
                  Selamat datang <em>kembali!</em>
                </>
              ) : (
                <>
                  Temukan jalur terbaik untuk <em>masa depanmu.</em>
                </>
              )}
            </h1>
          <p>
            {page === "login"
              ? "TrackPath membantumu mengenali potensi akademik, memilih jurusan, dan merencanakan karier dengan lebih percaya diri."
              : "TrackPath membantu siswa mengenali potensi akademik, memilih jurusan, dan menyiapkan keterampilan karier dengan lebih percaya diri."}
          </p>
          <div className="journey-card">
            <div className="journey-icon">
              <Icon name={counselorRequest ? "shield" : "spark"} size={26} />
            </div>
            <div>
              <strong>
                {counselorRequest
                  ? "Akses pendamping yang terlindungi"
                  : "Satu perjalanan, pilihan lebih terarah"}
              </strong>
              <span>
                {counselorRequest
                  ? "Akses Guru BK diberikan setelah identitas dan sekolah terverifikasi."
                  : "Analisis akademik hingga rencana pengembangan diri."}
              </span>
            </div>
          </div>
          {isFormPage && (
            <div className="registration-highlights">
              <div className="highlight-badge">
                <span className="highlight-icon mint">
                  <Icon name={counselorRequest ? "school" : "book"} size={18} />
                </span>
                <span>
                  <strong>{counselorRequest ? "Verifikasi Sekolah" : "Kenali Potensimu"}</strong>
                  <small>
                    {counselorRequest
                      ? "Identitas dan afiliasi ditinjau"
                      : "Profil akademik yang lebih bermakna"}
                  </small>
                </span>
              </div>
              <div className="highlight-badge">
                <span className="highlight-icon sky">
                  <Icon name={counselorRequest ? "shield" : "target"} size={18} />
                </span>
                <span>
                  <strong>{counselorRequest ? "Akses Terbatas" : "Rancang Langkahmu"}</strong>
                  <small>
                    {counselorRequest
                      ? "Aktif setelah pengajuan disetujui"
                      : "Arah studi dan karier lebih terencana"}
                  </small>
                </span>
              </div>
            </div>
          )}
        </div>
        <div className="auth-footer">
          © 2025 TrackPath · Platform Pendukung Keputusan Pendidikan
        </div>
      </div>

      <section className={`auth-form-wrap ${isFormPage ? "registration" : ""}`}>
        <form
          className="auth-card"
          onSubmit={
            page === "login"
              ? handleLogin
              : (event) => {
                  event.preventDefault();
                  setPage(studentRegistration ? "login" : "counselor-submitted");
                }
          }
        >
          <div className="mobile-logo">
            <Logo />
          </div>
          {page === "login" ? (
          <>
            <button
              type="button"
              className="back-link"
              onClick={() => setPage("landing")}
            >
              ← Kembali ke Beranda
            </button>

            <h2>Masuk ke TrackPath</h2>
            <p className="muted auth-subtitle">
              Peran dan akses ditentukan berdasarkan status akun
              yang terverifikasi.
            </p>

            <div className="form-stack">
              <label className="field">
                <span>Email atau Username</span>
                <input
                  value={identity}
                  onChange={(event) => setIdentity(event.target.value)}
                  placeholder="Email atau Username"
                  autoComplete="username"
                  required
                />
              </label>

              <PasswordField
                label="Kata Sandi"
                placeholder="Masukkan kata sandi"
              />
            </div>

            <div className="auth-forgot-row">
              <button
                type="button"
                className="link-btn"
                onClick={() =>
                  window.alert(
                    "Pemulihan kata sandi akan tersedia setelah integrasi backend."
                  )
                }
              >
                Lupa Kata Sandi?
              </button>
            </div>

            <button className="btn primary wide" type="submit">
              Masuk
            </button>

            <div className="divider auth-divider">
              <span>atau</span>
            </div>

            <button
              type="button"
              className="btn google-login wide"
              onClick={() => setGoogleOpen(true)}
            >
              <span className="google-mark">G</span>
              Lanjutkan dengan Google
            </button>

            <p className="auth-signup-link">
              Belum punya akun?{" "}
              <button
                type="button"
                className="link-btn"
                onClick={() => setPage("choose-role")}
              >
                Daftar
              </button>
            </p>
</>
          ) : (
            <>
              <button type="button" className="back-link" onClick={() => setPage("landing")}>
                ← Kembali ke Beranda
              </button>
              <span className="mini-pill">
                {studentRegistration ? "PENDAFTARAN SISWA" : "VERIFIKASI GURU BK"}
              </span>
              <h2>{studentRegistration ? "Buat akun siswa" : "Pengajuan Akses Guru BK"}</h2>
              <p className="muted">
                {studentRegistration
                  ? "Lengkapi informasi berikut untuk memulai."
                  : "Lengkapi identitas dan informasi sekolah untuk proses verifikasi."}
              </p>
              <div className="section-label">
                <span>1</span> Informasi Pribadi
              </div>
              <div className="form-grid personal-fields">
                <Field label="Nama Lengkap" placeholder="Masukkan nama lengkap" />
                <Field
                  label={studentRegistration ? "NISN" : "NIP/NUPTK (jika tersedia)"}
                  placeholder={
                    studentRegistration ? "Nomor induk siswa" : "Nomor identitas pendidik"
                  }
                  optional={counselorRequest}
                />
                <Field
                  label={studentRegistration ? "Asal Sekolah" : "Nama Sekolah"}
                  placeholder="Cari nama sekolah"
                />
                {studentRegistration && <Field label="Kelas" placeholder="Contoh: XII IPA 1" />}
              </div>
              <div className="section-label account-section">
                <span>2</span> Informasi Akun
              </div>
              <div className="form-grid account-fields">
                <Field label="Email" placeholder="nama@email.com" type="email" />
                <Field label="Username" placeholder="Buat username" />
                <PasswordField label="Kata Sandi" placeholder="Minimal 8 karakter" />
                <PasswordField label="Konfirmasi Kata Sandi" placeholder="Ulangi kata sandi" />
              </div>
              {counselorRequest && (
                <div className="verification-info-card">
                  <Icon name="shield" size={21} />
                  <div>
                    <strong>Mengapa perlu verifikasi?</strong>
                    <span>
                      Untuk melindungi data akademik siswa, akses Guru BK hanya diberikan kepada
                      tenaga pendidik yang telah diverifikasi.
                    </span>
                  </div>
                </div>
              )}
              <label className="consent">
                <input type="checkbox" required /> Saya menyetujui Syarat & Ketentuan serta
                Kebijakan Privasi TrackPath.
              </label>
              <button className="btn primary wide" type="submit">
                {studentRegistration ? "Buat Akun Siswa" : "Kirim Pengajuan"}{" "}
                <Icon name="arrow" size={18} />
              </button>
              <p className="center-text">
                Sudah memiliki akun?{" "}
                <button type="button" className="link-btn" onClick={() => setPage("login")}>
                  Masuk di sini
                </button>
              </p>
            </>
          )}
        </form>
      </section>
      {googleOpen && (
        <div className="google-modal-backdrop" onClick={() => setGoogleOpen(false)}>
          <section className="google-modal" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setGoogleOpen(false)}>
              <Icon name="close" />
            </button>
            <span className="google-mark large">G</span>
            <h2>Pilih akun demo</h2>
            <p>Simulasi ini tidak terhubung ke Google OAuth atau meminta kata sandi Google.</p>
            <div className="google-account-list">
              <button onClick={() => onLogin("student")}>
                <span className="account-avatar student">AN</span>
                <span>
                  <strong>Alya Nurfadila</strong>
                  <small>alya.siswa@demo.trackpath.id · Siswa</small>
                </span>
                <Icon name="chevron" size={17} />
              </button>
              <button onClick={() => onLogin("counselor")}>
                <span className="account-avatar counselor">RS</span>
                <span>
                  <strong>Rina Setiawati</strong>
                  <small>rina.guru@demo.trackpath.id · Guru BK disetujui</small>
                </span>
                <Icon name="chevron" size={17} />
              </button>
              <button onClick={() => setPage("pending")}>
                <span className="account-avatar pending">DP</span>
                <span>
                  <strong>Dewi Puspita</strong>
                  <small>dewi.pending@demo.trackpath.id · Menunggu verifikasi</small>
                </span>
                <Icon name="chevron" size={17} />
              </button>
              <button onClick={() => setPage("register-student")}>
                <span className="account-avatar unknown">?</span>
                <span>
                  <strong>Gunakan akun lain</strong>
                  <small>Akun baru diarahkan ke pendaftaran siswa</small>
                </span>
                <Icon name="chevron" size={17} />
              </button>
            </div>
            <small>
              Google tidak memberikan hak akses Guru BK secara otomatis. Peran mengikuti status akun
              TrackPath yang telah diverifikasi.
            </small>
          </section>
        </div>
      )}
    </main>
  );
}

const subjects = [
  "Matematika",
  "Bahasa Indonesia",
  "Bahasa Inggris",
  "Fisika",
  "Kimia",
  "Biologi",
  "Informatika",
];
const initialGrades = [
  [84, 86, 88, 90, 92],
  [86, 87, 88, 89, 90],
  [88, 88, 89, 91, 92],
  [82, 85, 87, 88, 90],
  [81, 83, 85, 87, 89],
  [84, 85, 86, 87, 88],
  [90, 92, 93, 94, 95],
];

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

const students = [
  ["Alya Nurfadila", "XII IPA 1", "87,4", "Teknologi Informasi", "92%", "Lengkap"],
  ["Bagas Ramadhan", "XII IPA 2", "85,8", "Teknik Mesin", "89%", "Lengkap"],
  ["Citra Maharani", "XII IPA 1", "88,1", "Kedokteran", "87%", "Lengkap"],
  ["Dimas Pratama", "XII IPS 1", "83,6", "Manajemen", "86%", "Perlu ditinjau"],
  ["Farah Azzahra", "XII IPA 3", "86,9", "Arsitektur", "84%", "Lengkap"],
];

function CounselorDashboard({ navigate }: { navigate: (page: AppPage) => void }) {
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState("Semua Kelas");
  const [student, setStudent] = useState<string[] | null>(null);
  const filtered = useMemo(
    () =>
      students.filter(
        (s) =>
          (grade === "Semua Kelas" || s[1] === grade) &&
          s[0].toLowerCase().includes(query.toLowerCase()),
      ),
    [query, grade],
  );
  return (
    <>
      <section className="counselor-welcome">
        <div>
          <span className="eyebrow">RINGKASAN SEKOLAH</span>
          <h1>Selamat datang, Ibu Rina</h1>
          <p>Pantau kesiapan akademik dan bantu siswa mengambil keputusan yang lebih terarah.</p>
        </div>
        <div className="counselor-welcome-actions">
          <button className="btn secondary">Unduh Laporan Kelas</button>
          <button className="btn primary" onClick={() => navigate("monitoring")}>
            Monitoring Siswa <Icon name="arrow" size={17} />
          </button>
        </div>
      </section>
      <div className="stat-grid counselor-stats">
        <StatCard
          icon="user"
          color="purple"
          label="Total Siswa"
          value="128"
          detail="6 kelas terpantau"
        />
        <StatCard
          icon="book"
          color="mint"
          label="Data Lengkap"
          value="104"
          detail="81% dari total siswa"
        />
        <StatCard
          icon="spark"
          color="peach"
          label="Sudah Dianalisis"
          value="96"
          detail="8 analisis minggu ini"
        />
        <StatCard
          icon="info"
          color="yellow"
          label="Perlu Pendampingan"
          value="12"
          detail="Prioritas tindak lanjut"
        />
      </div>
      <div className="counselor-overview">
        <section className="card distribution">
          <CardHead
            title="Distribusi Bidang Rekomendasi"
            subtitle="Minat akademik siswa kelas XII"
          />
          <div className="donut-wrap">
            <div className="donut">
              <span>
                <strong>96</strong>Siswa
              </span>
            </div>
            <div className="legend-list">
              {[
                ["Teknologi & Komputer", "32%"],
                ["Sains & Kesehatan", "26%"],
                ["Bisnis & Ekonomi", "22%"],
                ["Seni & Desain", "12%"],
                ["Lainnya", "8%"],
              ].map((x, i) => (
                <div key={x[0]}>
                  <i className={`l${i}`} />
                  <span>{x[0]}</span>
                  <b>{x[1]}</b>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="card counselor-alerts">
          <CardHead title="Perlu Perhatian" subtitle="Siswa yang membutuhkan tindak lanjut" />
          {[
            ["DK", "Dimas Kurniawan", "Data akademik belum lengkap"],
            ["NP", "Nadia Putri", "Pilihan jurusan belum ditinjau"],
            ["RF", "Rizky Fauzan", "Skill gap prioritas tinggi"],
          ].map((x, i) => (
            <div className="alert-row" key={x[1]}>
              <div className={`alert-avatar a${i}`}>{x[0]}</div>
              <div>
                <strong>{x[1]}</strong>
                <span>{x[2]}</span>
              </div>
              <button>
                <Icon name="chevron" size={17} />
              </button>
            </div>
          ))}
        </section>
      </div>
      <div className="counselor-activity-grid">
        <section className="card completion-summary-card">
          <CardHead title="Kelengkapan Data Akademik" subtitle="Ringkasan seluruh kelas XII" />
          {[
            ["Lengkap", 81, "mint"],
            ["Sedang dilengkapi", 13, "yellow"],
            ["Belum mulai", 6, "peach"],
          ].map((item) => (
            <Progress
              key={item[0]}
              label={item[0] as string}
              value={item[1] as number}
              color={item[2] as string}
            />
          ))}
        </section>
        <section className="card recent-activity-card">
          <CardHead title="Aktivitas Siswa Terbaru" subtitle="Pembaruan 7 hari terakhir" />
          {[
            ["Alya Nurfadila", "Memperbarui nilai Semester 5", "10 menit lalu"],
            ["Bagas Ramadhan", "Melihat rekomendasi universitas", "1 jam lalu"],
            ["Citra Maharani", "Melengkapi target karier", "Kemarin"],
          ].map((activity, index) => (
            <div className="recent-activity-row" key={activity[0]}>
              <span className={`student-avatar av${index}`}>
                {activity[0]
                  .split(" ")
                  .map((name) => name[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div>
                <strong>{activity[0]}</strong>
                <span>{activity[1]}</span>
              </div>
              <small>{activity[2]}</small>
            </div>
          ))}
        </section>
      </div>
      <section className="card students-card">
        <div className="student-table-head">
          <CardHead
            title="Daftar & Monitoring Siswa"
            subtitle={`${filtered.length} siswa ditampilkan`}
          />
          <div>
            <div className="search-large">
              <Icon name="search" size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama siswa..."
              />
            </div>
            <select value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option>Semua Kelas</option>
              <option>XII IPA 1</option>
              <option>XII IPA 2</option>
              <option>XII IPS 1</option>
            </select>
          </div>
        </div>
        <div className="table-scroll">
          <table className="student-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Kelas</th>
                <th>Rata-rata</th>
                <th>Rekomendasi Utama</th>
                <th>Kecocokan</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s[0]}>
                  <td>
                    <div className={`student-avatar av${i}`}>
                      {s[0]
                        .split(" ")
                        .map((x) => x[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <strong>{s[0]}</strong>
                  </td>
                  <td>{s[1]}</td>
                  <td>
                    <strong>{s[2]}</strong>
                  </td>
                  <td>{s[3]}</td>
                  <td>
                    <span className="score-badge">{s[4]}</span>
                  </td>
                  <td>
                    <span className={`table-status ${s[5] === "Lengkap" ? "complete" : "review"}`}>
                      <i />
                      {s[5]}
                    </span>
                  </td>
                  <td>
                    <button className="icon-btn" onClick={() => navigate("student-detail")}>
                      <Icon name="chevron" size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <div className="disclaimer">
        <Icon name="info" size={18} />
        <span>
          Seluruh hasil analisis pada prototipe ini menggunakan <strong>data demonstrasi</strong>{" "}
          untuk mendukung proses pendampingan.
        </span>
      </div>
      {student && (
        <div className="modal-backdrop" onClick={() => setStudent(null)}>
          <div className="modal card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setStudent(null)}>
              <Icon name="close" />
            </button>
            <div className="student-detail-avatar">
              {student[0]
                .split(" ")
                .map((x) => x[0])
                .join("")
                .slice(0, 2)}
            </div>
            <span className="eyebrow">RINGKASAN SISWA</span>
            <h2>{student[0]}</h2>
            <p>{student[1]} · SMAN 8 Jakarta</p>
            <div className="modal-stats">
              <div>
                <strong>{student[2]}</strong>
                <span>Rata-rata nilai</span>
              </div>
              <div>
                <strong>{student[4]}</strong>
                <span>Kecocokan jurusan</span>
              </div>
            </div>
            <h3>Rekomendasi utama</h3>
            <p>
              {student[3]} dengan status data <strong>{student[5].toLowerCase()}</strong>.
            </p>
            <button className="btn primary wide" onClick={() => setStudent(null)}>
              Tutup Ringkasan
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const monitoringStudents = [
  {
    name: "Alya Nurfadila",
    nisn: "0086241973",
    className: "XII IPA 1",
    profile: "Lengkap",
    grades: "Lengkap",
    analysis: "Sudah dianalisis",
    average: "87,4",
  },
  {
    name: "Bagas Ramadhan",
    nisn: "0087364218",
    className: "XII IPA 2",
    profile: "Lengkap",
    grades: "Lengkap",
    analysis: "Sudah dianalisis",
    average: "85,8",
  },
  {
    name: "Citra Maharani",
    nisn: "0088475129",
    className: "XII IPA 1",
    profile: "Lengkap",
    grades: "Lengkap",
    analysis: "Sudah dianalisis",
    average: "88,1",
  },
  {
    name: "Dimas Pratama",
    nisn: "0089586230",
    className: "XII IPS 1",
    profile: "Belum lengkap",
    grades: "Perlu dilengkapi",
    analysis: "Belum dianalisis",
    average: "83,6",
  },
  {
    name: "Farah Azzahra",
    nisn: "0081697341",
    className: "XII IPA 3",
    profile: "Lengkap",
    grades: "Lengkap",
    analysis: "Sudah dianalisis",
    average: "86,9",
  },
  {
    name: "Nadia Putri",
    nisn: "0082708452",
    className: "XII IPS 1",
    profile: "Belum lengkap",
    grades: "Lengkap",
    analysis: "Perlu ditinjau",
    average: "84,2",
  },
];

function StudentMonitoring({ navigate }: { navigate: (page: AppPage) => void }) {
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("Semua Kelas");
  const [completion, setCompletion] = useState("Semua Status Data");
  const [analysis, setAnalysis] = useState("Semua Status Analisis");
  const [sort, setSort] = useState("Nama A–Z");
  const filtered = monitoringStudents
    .filter(
      (student) =>
        (student.name.toLowerCase().includes(query.toLowerCase()) ||
          student.nisn.includes(query)) &&
        (classFilter === "Semua Kelas" || student.className === classFilter) &&
        (completion === "Semua Status Data" || student.grades === completion) &&
        (analysis === "Semua Status Analisis" || student.analysis === analysis),
    )
    .sort((a, b) =>
      sort === "Nilai Tertinggi"
        ? Number(b.average.replace(",", ".")) - Number(a.average.replace(",", "."))
        : a.name.localeCompare(b.name),
    );

  return (
    <>
      <section className="monitoring-hero card">
        <div>
          <span className="eyebrow">PENDAMPINGAN SISWA</span>
          <h1>Monitoring Siswa</h1>
          <p>Cari, filter, dan tinjau kesiapan data siswa dalam lingkup SMAN 8 Jakarta.</p>
        </div>
        <div className="monitoring-hero-stat">
          <strong>128</strong>
          <span>Siswa terpantau</span>
        </div>
      </section>
      <section className="card monitoring-filters">
        <div className="search-large">
          <Icon name="search" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau NISN..."
          />
        </div>
        <select value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
          <option>Semua Kelas</option>
          <option>XII IPA 1</option>
          <option>XII IPA 2</option>
          <option>XII IPA 3</option>
          <option>XII IPS 1</option>
        </select>
        <select value={completion} onChange={(event) => setCompletion(event.target.value)}>
          <option>Semua Status Data</option>
          <option>Lengkap</option>
          <option>Perlu dilengkapi</option>
        </select>
        <select value={analysis} onChange={(event) => setAnalysis(event.target.value)}>
          <option>Semua Status Analisis</option>
          <option>Sudah dianalisis</option>
          <option>Belum dianalisis</option>
          <option>Perlu ditinjau</option>
        </select>
        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option>Nama A–Z</option>
          <option>Nilai Tertinggi</option>
        </select>
      </section>
      <section className="card monitoring-table-card">
        <CardHead
          title="Daftar Siswa"
          subtitle={`${filtered.length} dari ${monitoringStudents.length} data demo ditampilkan`}
        />
        <div className="table-scroll">
          <table className="monitoring-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>NISN</th>
                <th>Kelas</th>
                <th>Status Profil</th>
                <th>Status Nilai Akademik</th>
                <th>Status Analisis</th>
                <th>Rata-rata</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student, index) => (
                <tr key={student.nisn}>
                  <td>
                    <span className={`student-avatar av${index % 5}`}>
                      {student.name
                        .split(" ")
                        .map((name) => name[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                    <strong>{student.name}</strong>
                  </td>
                  <td>{student.nisn}</td>
                  <td>{student.className}</td>
                  <td>
                    <StatusBadge label={student.profile} />
                  </td>
                  <td>
                    <StatusBadge label={student.grades} />
                  </td>
                  <td>
                    <StatusBadge label={student.analysis} />
                  </td>
                  <td>
                    <strong>{student.average}</strong>
                  </td>
                  <td>
                    <button className="detail-link" onClick={() => navigate("student-detail")}>
                      Lihat Detail <Icon name="chevron" size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-pagination">
          <span>Menampilkan 1–{filtered.length} dari 128 siswa</span>
          <div>
            <button disabled>←</button>
            <button className="active">1</button>
            <button>2</button>
            <button>3</button>
            <button>→</button>
          </div>
        </div>
      </section>
      <div className="scope-note">
        <Icon name="shield" size={18} />
        Prototipe menampilkan lingkup satu sekolah. Pada sistem produksi, akses wajib dibatasi dan
        ditegakkan oleh otorisasi backend.
      </div>
    </>
  );
}

function StatusBadge({ label }: { label: string }) {
  const state =
    label === "Lengkap" || label === "Sudah dianalisis"
      ? "complete"
      : label.includes("Belum") || label.includes("Perlu")
        ? "review"
        : "neutral";
  return <span className={`monitor-status ${state}`}>{label}</span>;
}

function CounselorStudentDetail({
  navigate,
  grades,
  activities,
  notes,
  setNotes,
  needsRecalculation,
}: {
  navigate: (page: AppPage) => void;
  grades: number[][];
  activities: Activity[];
  notes: string[];
  setNotes: (notes: string[]) => void;
  needsRecalculation: boolean;
}) {
  const [note, setNote] = useState("");
  const averages = grades.map((row) => row.reduce((sum, value) => sum + value, 0) / row.length);
  const overall = averages.reduce((sum, value) => sum + value, 0) / averages.length;
  const attentionSubjects = subjects.filter((_, index) => averages[index] < 86);

  return (
    <>
      <section className="student-detail-header card">
        <div className="student-detail-identity">
          <div className="student-detail-avatar">AN</div>
          <div>
            <span className="eyebrow">PROFIL SISWA</span>
            <h1>Alya Nurfadila</h1>
            <p>NISN 0086241973 · XII IPA 1 · SMAN 8 Jakarta</p>
          </div>
        </div>
        <button className="btn primary" onClick={() => navigate("edit-academic")}>
          <Icon name="edit" size={17} /> Perbarui Nilai
        </button>
      </section>
      {needsRecalculation && (
        <div className="recalculation-alert">
          <Icon name="info" size={18} />
          Nilai telah diperbarui. Prediksi dan rekomendasi perlu dianalisis ulang.
        </div>
      )}
      <div className="student-detail-grid">
        <section className="card detail-academic-card">
          <CardHead title="Ringkasan Akademik" subtitle="Tren Semester 1–5" />
          <div className="detail-academic-summary">
            <div>
              <strong>{overall.toFixed(1)}</strong>
              <span>Rata-rata keseluruhan</span>
            </div>
            <div>
              <strong>+3,2%</strong>
              <span>Tren lima semester</span>
            </div>
            <div>
              <strong>{attentionSubjects.length}</strong>
              <span>Mapel perlu perhatian</span>
            </div>
          </div>
          <LineChart />
          <div className="attention-subjects">
            <span>Perlu perhatian:</span>
            {attentionSubjects.map((subject) => (
              <b key={subject}>{subject}</b>
            ))}
          </div>
        </section>
        <section className="card detail-activity-card">
          <CardHead title="Kegiatan Ekstrakurikuler" subtitle="Data dari profil siswa" />
          {activities.map((activity) => (
            <div className="detail-activity-row" key={activity.id}>
              <span className="activity-entry-icon">
                <Icon name="spark" size={17} />
              </span>
              <div>
                <strong>{activity.name}</strong>
                <span>
                  {activity.role} · {activity.period}
                </span>
                <small>{activity.description}</small>
              </div>
            </div>
          ))}
          <div className="achievement-summary">
            <Icon name="spark" size={18} />
            <div>
              <strong>Finalis Lomba Robotik Nasional</strong>
              <span>Prestasi 2024</span>
            </div>
          </div>
        </section>
        <section className="card detail-major-card">
          <CardHead title="Prediksi Program Studi" subtitle="Data simulasi rekomendasi" />
          {majors.map((major, index) => (
            <div className="detail-recommendation-row" key={major.name}>
              <span>0{index + 1}</span>
              <div>
                <strong>{major.name}</strong>
                <small>{major.field}</small>
              </div>
              <b>{major.score}%</b>
            </div>
          ))}
        </section>
        <section className="card detail-university-card">
          <CardHead title="Rekomendasi Universitas" subtitle="Pilihan teratas" />
          {universities.slice(0, 3).map((university) => (
            <div className="detail-recommendation-row" key={university.abbr}>
              <span className={`uni-logo ${university.color}`}>{university.abbr}</span>
              <div>
                <strong>{university.name}</strong>
                <small>
                  {university.major} · {university.path}
                </small>
              </div>
              <b>{university.score}%</b>
            </div>
          ))}
        </section>
        <section className="card detail-career-card">
          <CardHead title="Perencanaan Karier" subtitle="Target dan prioritas pengembangan" />
          <div className="career-detail-summary">
            <span className="career-symbol">
              <Icon name="chart" />
            </span>
            <div>
              <span>TARGET KARIER</span>
              <h3>Data Scientist</h3>
              <p>Kesiapan simulasi self-assessment: 74%</p>
            </div>
          </div>
          <div className="priority-skill-list">
            <span>
              <b>Machine Learning</b>
              <i>Gap 30%</i>
            </span>
            <span>
              <b>Python Programming</b>
              <i>Gap 22%</i>
            </span>
          </div>
        </section>
        <section className="card counseling-notes-card">
          <CardHead title="Catatan Bimbingan" subtitle="Khusus staf sekolah yang berwenang" />
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Tulis hasil diskusi, tindak lanjut, atau rekomendasi pendampingan..."
          />
          <button
            className="btn primary"
            disabled={!note.trim()}
            onClick={() => {
              setNotes([note, ...notes]);
              setNote("");
            }}
          >
            Simpan Catatan
          </button>
          <div className="previous-notes">
            <h4>Riwayat Catatan</h4>
            {notes.map((savedNote, index) => (
              <article key={`${savedNote}-${index}`}>
                <div>
                  <strong>Rina Setiawati</strong>
                  <span>{index === 0 ? "Hari ini" : "5 Februari 2025"}</span>
                </div>
                <p>{savedNote}</p>
              </article>
            ))}
          </div>
          <p className="private-note">
            <Icon name="shield" size={14} /> Pada sistem produksi, catatan ini bersifat privat dan
            hanya dapat diakses staf sekolah terotorisasi.
          </p>
        </section>
      </div>
    </>
  );
}

function CounselorAcademicEdit({
  navigate,
  grades,
  setGrades,
  setNeedsRecalculation,
}: {
  navigate: (page: AppPage) => void;
  grades: number[][];
  setGrades: (grades: number[][]) => void;
  setNeedsRecalculation: (value: boolean) => void;
}) {
  const [semester, setSemester] = useState(4);
  const [draftGrades, setDraftGrades] = useState(grades.map((row) => [...row]));
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <section className="edit-grade-student card">
        <div className="student-detail-identity">
          <div className="student-detail-avatar">AN</div>
          <div>
            <span className="eyebrow">KOREKSI DATA AKADEMIK</span>
            <h1>Alya Nurfadila</h1>
            <p>NISN 0086241973 · XII IPA 1</p>
          </div>
        </div>
        <div className="authorized-badge">
          <Icon name="shield" size={16} /> Koreksi oleh Guru BK
        </div>
      </section>
      <section className="card grade-edit-card">
        <CardHead
          title="Nilai per Semester"
          subtitle="Pilih semester dan perbarui nilai yang perlu dikoreksi"
        />
        <div className="semester-tabs">
          {[0, 1, 2, 3, 4].map((item) => (
            <button
              className={semester === item ? "active" : ""}
              onClick={() => setSemester(item)}
              key={item}
            >
              Semester {item + 1}
            </button>
          ))}
        </div>
        <div className="grade-edit-grid">
          {subjects.map((subject, index) => (
            <label className="field" key={subject}>
              <span>{subject}</span>
              <input
                type="number"
                min="0"
                max="100"
                value={draftGrades[index][semester]}
                onChange={(event) => {
                  const next = draftGrades.map((row) => [...row]);
                  next[index][semester] = Math.max(0, Math.min(100, Number(event.target.value)));
                  setDraftGrades(next);
                }}
              />
            </label>
          ))}
        </div>
        <div className="page-actions">
          <button className="btn secondary" onClick={() => navigate("student-detail")}>
            Batal
          </button>
          <button className="btn primary" onClick={() => setConfirming(true)}>
            Simpan Perubahan
          </button>
        </div>
      </section>
      <section className="card edit-history-card">
        <CardHead title="Riwayat Perubahan" subtitle="Simulasi jejak audit" />
        <div className="history-row">
          <span className="alert-avatar">RS</span>
          <div>
            <strong>Rina Setiawati</strong>
            <p>Memperbarui nilai Informatika Semester 4: 92 → 94</p>
          </div>
          <time>10 Februari 2025, 09.42</time>
        </div>
      </section>
      <div className="scope-note">
        <Icon name="info" size={17} /> Siswa tetap menjadi pengisi data utama. Koreksi Guru BK harus
        dibatasi berdasarkan lingkup sekolah dan dicatat oleh backend pada implementasi produksi.
      </div>
      {confirming && (
        <div className="modal-backdrop" onClick={() => setConfirming(false)}>
          <div className="modal card" onClick={(event) => event.stopPropagation()}>
            <div className="status-symbol waiting">
              <Icon name="edit" size={28} />
            </div>
            <h2>Konfirmasi perubahan nilai</h2>
            <p>
              Perubahan dapat membuat hasil prediksi perlu dihitung ulang. Simpan koreksi Semester{" "}
              {semester + 1}?
            </p>
            <div className="status-actions">
              <button className="btn secondary" onClick={() => setConfirming(false)}>
                Periksa Kembali
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  setGrades(draftGrades);
                  setNeedsRecalculation(true);
                  navigate("student-detail");
                }}
              >
                Ya, Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [auth, setAuth] = useState<AuthPage>("landing");
  const [role, setRole] = useState<Role | null>(null);
  const [page, setPage] = useState<AppPage>("dashboard");
  const [grades, setGrades] = useState(initialGrades);
  const [activities, setActivities] = useState<Activity[]>([
    {
      id: 1,
      name: "Klub Robotika",
      category: "Coding Club",
      role: "Ketua",
      period: "2023–2025",
      description: "Mengembangkan proyek robot line follower dan membimbing anggota baru.",
    },
    {
      id: 2,
      name: "Karya Ilmiah Remaja",
      category: "KIR",
      role: "Anggota",
      period: "2024–2025",
      description: "Riset sederhana tentang pemanfaatan data lingkungan sekolah.",
    },
  ]);
  const [counselingNotes, setCounselingNotes] = useState([
    "Diskusi awal menunjukkan minat kuat pada teknologi dan analisis data. Siswa disarankan mengeksplorasi proyek Python dasar.",
  ]);
  const [needsRecalculation, setNeedsRecalculation] = useState(false);
  const login = (r: Role) => {
    setRole(r);
    setPage(r === "student" ? "dashboard" : "counselor-dashboard");
  };
  const navigate = (p: AppPage) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  if (!role) {
    if (auth === "landing") return <LandingPage setPage={setAuth} />;
    return <AuthLayout page={auth} setPage={setAuth} onLogin={login} />;
  }
  return (
    <Shell
      role={role}
      page={page}
      navigate={navigate}
      logout={() => {
        setRole(null);
        setAuth("landing");
      }}
    >
      {page === "dashboard" && (
        <Dashboard navigate={navigate} dataComplete={grades.flat().every(Number.isFinite)} />
      )}
      {page === "profile" && (
        <Profile activities={activities} setActivities={setActivities} navigate={navigate} />
      )}
      {page === "academic" && (
        <Academic
          navigate={navigate}
          grades={grades}
          setGrades={setGrades}
          activities={activities}
          setActivities={setActivities}
        />
      )}
      {page === "major" && <MajorPrediction navigate={navigate} />}
      {page === "university" && <University />}
      {page === "career" && <Career navigate={navigate} />}
      {page === "skills" && <Skills />}
      {page === "counselor-dashboard" && <CounselorDashboard navigate={navigate} />}
      {page === "monitoring" && <StudentMonitoring navigate={navigate} />}
      {page === "student-detail" && (
        <CounselorStudentDetail
          navigate={navigate}
          grades={grades}
          activities={activities}
          notes={counselingNotes}
          setNotes={setCounselingNotes}
          needsRecalculation={needsRecalculation}
        />
      )}
      {page === "edit-academic" && (
        <CounselorAcademicEdit
          navigate={navigate}
          grades={grades}
          setGrades={setGrades}
          setNeedsRecalculation={setNeedsRecalculation}
        />
      )}
    </Shell>
  );
}