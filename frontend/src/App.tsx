import { useEffect, useState, type FormEvent } from "react";
import RegistrationFlow from "./components/RegistrationFlow";
import Shell from "./components/layout/Shell";
import { Icon, Logo } from "./components/ui/Shared";
import CardHead from "./components/ui/CardHead";
import type { Role, AppPage } from "./types/navigation";
import { isLive } from "./lib/mode";
import { initials } from "./lib/counselor";
import { SessionProvider, useSession } from "./lib/session";
import DashboardLive from "./pages/student/live/DashboardLive";
import AcademicLive from "./pages/student/live/AcademicLive";
import MajorPredictionLive from "./pages/student/live/MajorPredictionLive";
import UniversityLive from "./pages/student/live/UniversityLive";
import CareerLive from "./pages/student/live/CareerLive";
import SkillsLive from "./pages/student/live/SkillsLive";
import ProfileLive from "./pages/student/live/ProfileLive";
import CounselorDashboardLive from "./pages/counselor/live/CounselorDashboardLive";
import StudentMonitoringLive from "./pages/counselor/live/StudentMonitoringLive";
import CounselorStudentDetailLive from "./pages/counselor/live/CounselorStudentDetailLive";
import CounselorProfileLive from "./pages/counselor/live/CounselorProfileLive";
import AdminLive from "./pages/admin/AdminLive";
import ResetPasswordLive from "./pages/auth/ResetPasswordLive";
import type { Activity } from "./types/student";
import Dashboard from "./pages/student/Dashboard";
import Profile from "./pages/student/Profile";
import Academic from "./pages/student/Academic";
import MajorPrediction from "./pages/student/MajorPrediction";
import University from "./pages/student/University";
import Career from "./pages/student/Career";
import Skills from "./pages/student/Skills";
import CounselorDashboard from "./pages/counselor/CounselorDashboard";
import StudentMonitoring from "./pages/counselor/StudentMonitoring";
import CounselorProfile from "./pages/counselor/CounselorProfile";
import CounselorStudentDetail from "./pages/counselor/CounselorStudentDetail";
import ProgramDetail from "./pages/counselor/ProgramDetail";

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

function PasswordField({ label, placeholder, name }: { label: string; placeholder: string; name?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field password-field">
      <span>{label}</span>
      <div>
        <input type={visible ? "text" : "password"} name={name} placeholder={placeholder} autoComplete={name === "password" ? "current-password" : undefined} required />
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
            {!isLive && (
              <div className="trust-avatars">
                <span>AN</span>
                <span>BR</span>
                <span>CM</span>
              </div>
            )}
            <p>
              <strong>Eksplorasi lebih terarah</strong>
              Dibuat untuk siswa dan pendamping sekolah
            </p>
          </div>
        </div>
        <div className={`hero-previews${isLive ? " hero-previews-live" : ""}`} aria-label="Pratinjau fitur TrackPath">
          <article className="preview-card preview-major">
            <div className="preview-card-head">
              <span className="preview-icon purple">
                <Icon name="spark" />
              </span>
              <span className="preview-label">PREDIKSI AI</span>
            </div>
            <h3>Prediksi Program Studi</h3>
            {isLive ? (
              <p>Bidang studi yang selaras dengan pola nilai rapormu.</p>
            ) : (
              <>
                <p>Teknologi Informasi</p>
                <div className="preview-score">
                  <div>
                    <i style={{ width: "92%" }} />
                  </div>
                  <strong>92%</strong>
                </div>
              </>
            )}
          </article>
          <article className="preview-card preview-university">
            <div className="preview-card-head">
              <span className="preview-icon blue">
                <Icon name="building" />
              </span>
              <span className="preview-label">KAMPUS PILIHAN</span>
            </div>
            <h3>Rekomendasi Universitas</h3>
            {isLive ? (
              <p>Program studi serupa di perguruan tinggi negeri.</p>
            ) : (
              <>
                <div className="preview-campus">
                  <span>UI</span>
                  <div>
                    <strong>Universitas Indonesia</strong>
                    <small>Depok Â· Kecocokan 90%</small>
                  </div>
                </div>
                <div className="preview-campus">
                  <span>ITB</span>
                  <div>
                    <strong>Institut Teknologi Bandung</strong>
                    <small>Bandung Â· Kecocokan 88%</small>
                  </div>
                </div>
              </>
            )}
          </article>
          <article className="preview-card preview-skill">
            <div className="preview-card-head">
              <span className="preview-icon mint">
                <Icon name="chart" />
              </span>
              <span className="preview-label">TARGET KARIER</span>
            </div>
            <h3>Analisis Skill Gap</h3>
            {isLive ? (
              <p>Selisih keterampilanmu terhadap target karier pilihanmu.</p>
            ) : (
              <div className="preview-readiness">
                <strong>74%</strong>
                <span>Kesiapan Data Scientist</span>
              </div>
            )}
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
        <span>{isLive ? "TrackPath. Sistem pendukung keputusan pendidikan." : "Â© 2025 TrackPath. Prototipe demonstrasi."}</span>
      </footer>
    </main>
  );
}

function AuthLayout({
  page,
  setPage,
  onLogin,
  notice,
}: {
  page: AuthPage;
  setPage: (page: AuthPage) => void;
  onLogin: (role: Role) => void;
  notice?: string | null;
}) {
  const { signIn, requestReset } = useSession();
  const [forgot, setForgot] = useState(false);
  const [resetInfo, setResetInfo] = useState<string | null>(null);
  const [identity, setIdentity] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [googleOpen, setGoogleOpen] = useState(false);
  const studentRegistration = page === "register-student";
  const counselorRequest = page === "request-counselor";
  const isFormPage = studentRegistration || counselorRequest;

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (isLive && forgot) {
      setBusy(true);
      setLoginError(null);
      setResetInfo(null);
      const err = await requestReset(identity);
      setBusy(false);
      if (err) setLoginError(err);
      else setResetInfo("Jika email terdaftar, tautan pemulihan sudah dikirim. Periksa kotak masuk dan folder spam.");
      return;
    }
    if (isLive) {
      const password = String(new FormData(event.currentTarget as HTMLFormElement).get("password") ?? "");
      setBusy(true);
      setLoginError(null);
      const err = await signIn(identity, password);
      setBusy(false);
      if (err) setLoginError(err);
      return;
    }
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
          Â© 2025 TrackPath Â· Platform Pendukung Keputusan Pendidikan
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
              â† Kembali ke Beranda
            </button>

            <h2>{forgot ? "Pulihkan Kata Sandi" : "Masuk ke TrackPath"}</h2>
            <p className="muted auth-subtitle">
              {forgot
                ? "Masukkan email akunmu. Kami akan mengirim tautan untuk membuat kata sandi baru."
                : "Peran dan akses ditentukan berdasarkan status akun yang terverifikasi."}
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

              {!forgot && (
              <PasswordField
                label="Kata Sandi"
                placeholder="Masukkan kata sandi"
                name="password"
              />
              )}
            </div>

            {(loginError || notice) && (
              <p className="muted" role="alert" style={{ color: "#b3261e" }}>{loginError ?? notice}</p>
            )}
            {resetInfo && <p className="muted" role="status">{resetInfo}</p>}

            <div className="auth-forgot-row">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  if (!isLive) {
                    window.alert("Pemulihan kata sandi tersedia pada mode terhubung.");
                    return;
                  }
                  setForgot(!forgot);
                  setLoginError(null);
                  setResetInfo(null);
                }}
              >
                {forgot ? "Kembali ke Masuk" : "Lupa Kata Sandi?"}
              </button>
            </div>

            <button className="btn primary wide" type="submit" disabled={busy}>
              {busy ? "Memproses..." : forgot ? "Kirim Tautan Pemulihan" : "Masuk"}
            </button>

            {!isLive && (
              <>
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
              </>
            )}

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
                â† Kembali ke Beranda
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
                  <small>alya.siswa@demo.trackpath.id Â· Siswa</small>
                </span>
                <Icon name="chevron" size={17} />
              </button>
              <button onClick={() => onLogin("counselor")}>
                <span className="account-avatar counselor">RS</span>
                <span>
                  <strong>Rina Setiawati</strong>
                  <small>rina.guru@demo.trackpath.id Â· Guru BK disetujui</small>
                </span>
                <Icon name="chevron" size={17} />
              </button>
              <button onClick={() => setPage("pending")}>
                <span className="account-avatar pending">DP</span>
                <span>
                  <strong>Dewi Puspita</strong>
                  <small>dewi.pending@demo.trackpath.id Â· Menunggu verifikasi</small>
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
    path: "SNBT Â· Mandiri",
    color: "yellow",
    alumni: "18 alumni sekolah pada bidang teknologi",
  },
  {
    abbr: "ITB",
    name: "Institut Teknologi Bandung",
    city: "Bandung, Jawa Barat",
    major: "Sistem dan Teknologi Informasi",
    score: 88,
    path: "SNBP Â· SNBT",
    color: "blue",
    alumni: "12 alumni sekolah pada rumpun STEI",
  },
  {
    abbr: "UGM",
    name: "Universitas Gadjah Mada",
    city: "Sleman, Yogyakarta",
    major: "Teknologi Informasi",
    score: 86,
    path: "SNBT Â· UM UGM",
    color: "purple",
    alumni: "15 alumni sekolah pada bidang terkait",
  },
  {
    abbr: "ITS",
    name: "Institut Teknologi Sepuluh Nopember",
    city: "Surabaya, Jawa Timur",
    major: "Teknologi Informasi",
    score: 84,
    path: "SNBP Â· SNBT",
    color: "mint",
    alumni: "9 alumni sekolah pada bidang teknologi",
  },
];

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
            <p>NISN 0086241973 Â· XII IPA 1</p>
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
            <p>Memperbarui nilai Informatika Semester 4: 92 â†’ 94</p>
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

function AppInner() {
  const { state: session, signOut, dismissBlocked } = useSession();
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
      period: "2023â€“2025",
      description: "Mengembangkan proyek robot line follower dan membimbing anggota baru.",
    },
    {
      id: 2,
      name: "Karya Ilmiah Remaja",
      category: "KIR",
      role: "Anggota",
      period: "2024â€“2025",
      description: "Riset sederhana tentang pemanfaatan data lingkungan sekolah.",
    },
  ]);
  const [selectedStudentId, setSelectedStudentId] = useState(3);
  const [liveStudentId, setLiveStudentId] = useState<string | null>(null);
  const [selectedProgramName, setSelectedProgramName] = useState("Sistem Informasi");
  const [needsRecalculation, setNeedsRecalculation] = useState(false);
  const liveRole: Role | null =
    isLive && session.status === "ready" && session.profile.role !== "admin" ? session.profile.role : null;
  useEffect(() => {
    if (liveRole) setPage(liveRole === "student" ? "dashboard" : "counselor-dashboard");
  }, [liveRole]);
  const activeRole = isLive ? liveRole : role;
  const login = (r: Role) => {
    setRole(r);
    setPage(r === "student" ? "dashboard" : "counselor-dashboard");
  };
  const navigate = (p: AppPage) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  if (isLive && session.status === "recovery") {
    return <ResetPasswordLive />;
  }
  if (isLive && session.status === "loading") {
    return <div role="status" style={{ padding: 32 }}>Memuat...</div>;
  }
  if (isLive && session.status === "ready" && session.profile.role === "admin") {
    return <AdminLive onLogout={() => { void signOut(); setAuth("landing"); }} />;
  }
  if (!activeRole) {
    const blocked = isLive && session.status === "blocked" ? session : null;
    const setAuthPage = (p: AuthPage) => {
      dismissBlocked();
      setAuth(p);
    };
    if (blocked?.reason === "pending" || blocked?.reason === "rejected") {
      return <AuthLayout page={blocked.reason} setPage={setAuthPage} onLogin={login} />;
    }
    if (auth === "landing") return <LandingPage setPage={setAuthPage} />;
    return <AuthLayout page={blocked ? "login" : auth} setPage={setAuthPage} onLogin={login} notice={blocked?.message} />;
  }
  return (
    <Shell
      role={activeRole}
      userInitials={isLive && session.status === "ready" ? initials(session.profile.full_name) : undefined}
      page={page}
      navigate={navigate}
      logout={() => {
        void signOut();
        setRole(null);
        setAuth("landing");
      }}
    >
      {page === "dashboard" && (isLive ? (
        <DashboardLive navigate={navigate} />
      ) : (
        <Dashboard navigate={navigate} dataComplete={grades.flat().every(Number.isFinite)} />
      ))}
      {page === "profile" && isLive && <ProfileLive navigate={navigate} />}
      {page === "profile" && !isLive && (
        <Profile activities={activities} setActivities={setActivities} navigate={navigate} />
      )}
      {page === "academic" && isLive && <AcademicLive navigate={navigate} />}
      {page === "academic" && !isLive && (
        <Academic
          navigate={navigate}
          grades={grades}
          setGrades={setGrades}
          activities={activities}
          setActivities={setActivities}
        />
      )}
      {page === "major" && (isLive ? <MajorPredictionLive navigate={navigate} /> : <MajorPrediction navigate={navigate} />)}
      {page === "university" && (isLive ? <UniversityLive /> : <University />)}
      {page === "career" && (isLive ? <CareerLive navigate={navigate} /> : <Career navigate={navigate} />)}
      {page === "skills" && (isLive ? <SkillsLive navigate={navigate} /> : <Skills />)}
      {page === "counselor-dashboard" && isLive && (
        <CounselorDashboardLive navigate={navigate} onSelectStudent={setLiveStudentId} />
      )}
      {page === "monitoring" && isLive && (
        <StudentMonitoringLive navigate={navigate} onSelectStudent={setLiveStudentId} />
      )}
      {page === "counselor-profile" && isLive && <CounselorProfileLive />}
      {page === "student-detail" && isLive && (
        <CounselorStudentDetailLive studentId={liveStudentId} navigate={navigate} />
      )}
      {page === "counselor-dashboard" && !isLive && (
        <CounselorDashboard navigate={navigate} onSelectStudent={setSelectedStudentId} />
      )}
      {page === "monitoring" && !isLive && (
        <StudentMonitoring navigate={navigate} onSelectStudent={setSelectedStudentId} />
      )}
      {page === "counselor-profile" && !isLive && <CounselorProfile />}
      {page === "student-detail" && !isLive && (
        <CounselorStudentDetail
          studentId={selectedStudentId}
          navigate={navigate}
          onSelectProgram={setSelectedProgramName}
        />
      )}
      {page === "program-detail" && (
        <ProgramDetail
          studentId={selectedStudentId}
          programName={selectedProgramName}
          navigate={navigate}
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

export default function App() {
  return (
    <SessionProvider>
      <AppInner />
    </SessionProvider>
  );
}
