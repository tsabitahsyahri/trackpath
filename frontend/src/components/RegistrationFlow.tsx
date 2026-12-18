import { useEffect, useState, type FormEvent } from "react";
import "./registration-flow.css";
import { isLive } from "../lib/mode";
import { getSupabase } from "../lib/api";

type RegistrationPage =
    | "choose-role"
    | "register-student"
    | "request-counselor";

type Role = "student" | "counselor";

type FormData = {
    name: string;
    number: string;
    school: string;
    className: string;
    email: string;
    password: string;
    confirm: string;
};

type Props = {
    page: RegistrationPage;
    setPage: (
        page: "landing" | "login" | RegistrationPage
    ) => void;
};

const emptyForm: FormData = {
    name: "",
    number: "",
    school: "",
    className: "",
    email: "",
    password: "",
    confirm: "",
};

export default function RegistrationFlow({
    page,
    setPage,
}: Props) {
    const [step, setStep] = useState(1);
    const [data, setData] = useState<FormData>(emptyForm);
    const [verified, setVerified] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [notice, setNotice] = useState("");
    const [consent, setConsent] = useState(false);
    const [busy, setBusy] = useState(false);
    const [schools, setSchools] = useState<{ id: string; name: string; city: string | null }[]>([]);

    useEffect(() => {
        if (!isLive) return;
        getSupabase()
            .from("schools")
            .select("id, name, city")
            .order("name")
            .then(({ data }) => setSchools((data ?? []) as { id: string; name: string; city: string | null }[]));
    }, []);

    async function signUp() {
        setBusy(true);
        const gradeMap: Record<string, number> = { X: 10, XI: 11, XII: 12 };
        const meta: Record<string, string> = {
            role: isCounselor ? "counselor" : "student",
            full_name: data.name.trim(),
            school_id: data.school,
            consent: "true",
        };
        if (isCounselor) {
            if (data.number.trim()) meta.nip_nuptk = data.number.trim();
        } else {
            meta.nisn = data.number.trim();
            meta.class_name = data.className;
            meta.grade_level = String(gradeMap[data.className] ?? "");
        }
        const { error } = await getSupabase().auth.signUp({
            email: data.email.trim(),
            password: data.password,
            options: { data: meta, emailRedirectTo: window.location.origin },
        });
        setBusy(false);
        if (error) {
            setNotice(
                /already registered/i.test(error.message)
                    ? "Email ini sudah terdaftar. Silakan masuk."
                    : /password/i.test(error.message)
                      ? "Kata sandi terlalu lemah. Gunakan kombinasi huruf dan angka."
                      : /rate limit/i.test(error.message)
                        ? "Batas pengiriman email verifikasi tercapai (server membatasi jumlah email per jam). Tunggu sekitar satu jam, atau minta admin mengonfirmasi akunmu."
                        : "Pendaftaran gagal. Periksa data lalu coba lagi.",
            );
            return;
        }
        setStep(3);
    }

    useEffect(() => {
    window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
    });
    }, [page, step]);

    const role: Role =
        page === "request-counselor"
        ? "counselor"
        : "student";

    const isCounselor = role === "counselor";

    const update = (
        key: keyof FormData,
        value: string
    ) => {
        setData((previous) => ({
        ...previous,
        [key]: value,
        }));
    };

    const goBack = () => {
        setNotice("");

        if (step === 1) {
        setPage("choose-role");
        } else if (step === 4) {
        setStep(3);
        } else {
        setStep((current) => current - 1);
        }
    };

    const next = (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setNotice("");

        if (step === 2) {
        if (data.password.length < 8) {
            setNotice(
            "Kata sandi minimal 8 karakter."
            );
            return;
        }

        if (data.password !== data.confirm) {
            setNotice(
            "Konfirmasi kata sandi belum cocok."
            );
            return;
        }
        }

        if (isLive && step === 2) {
            if (!consent) {
                setNotice("Persetujuan penggunaan data diperlukan untuk mendaftar.");
                return;
            }
            void signUp();
            return;
        }

        setStep((current) => current + 1);
    };

    return (
        <main className="auth-page registration-page tp-registration">
        <button
            type="button"
            className="tp-reg-home"
            onClick={() => setPage("landing")}
        >
            <span className="tp-reg-brand-mark">
            ◈
            </span>
            TrackPath
        </button>

        {page === "choose-role" ? (
            <section className="tp-reg-role-content">
            <h1>
                Mari mulai perjalananmu di{" "}
                <em>TrackPath</em>
            </h1>

            <p>
                Pilih peran yang sesuai dengan kamu.
            </p>

            <div className="tp-reg-roles">
                <button
                type="button"
                className="tp-reg-role-card"
                onClick={() => {
                    setData(emptyForm);
                    setStep(1);
                    setPage("register-student");
                }}
                >
                <span className="tp-reg-role-symbol tp-reg-student">
                    ✦
                </span>

                <strong>Siswa SMA</strong>

                <span>
                    Jelajahi potensi, temukan
                    program studi, dan rencanakan
                    kariermu.
                </span>

                <b
                    className="tp-reg-role-arrow"
                    aria-hidden="true"
                >
                    →
                </b>
                </button>

                <button
                type="button"
                className="tp-reg-role-card"
                onClick={() => {
                    setData(emptyForm);
                    setStep(1);
                    setPage("request-counselor");
                }}
                >
                <span className="tp-reg-role-symbol tp-reg-counselor">
                    ✳
                </span>

                <strong>Guru BK</strong>

                <span>
                    Dampingi siswa dalam
                    perencanaan pendidikan dan
                    karier berbasis data.
                </span>

                <small>
                    Akses memerlukan persetujuan
                    pengelola.
                </small>

                <b
                    className="tp-reg-role-arrow tp-reg-arrow-blue"
                    aria-hidden="true"
                >
                    →
                </b>
                </button>
            </div>

            <p className="tp-reg-bottom-link">
                Sudah punya akun?{" "}
                <button
                type="button"
                onClick={() => setPage("login")}
                >
                Masuk
                </button>
            </p>
            </section>
        ) : (
            <section className="tp-reg-flow">
            <nav
                className="tp-reg-progress"
                aria-label="Tahapan registrasi"
            >
                {[
                "Data Diri",
                "Buat Akun",
                "Konfirmasi",
                ].map((label, index) => (
                <div
                    className={
                    step >= index + 1
                        ? "tp-reg-step active"
                        : "tp-reg-step"
                    }
                    key={label}
                >
                    <span>{index + 1}</span>
                    <small>{label}</small>
                </div>
                ))}
            </nav>

            <div className="tp-reg-card">
                {step <= 2 && (
                <>
                    <button
                    className="tp-reg-back"
                    type="button"
                    onClick={goBack}
                    >
                    ← Kembali
                    </button>

                    <h1>
                    {step === 1
                        ? isCounselor
                        ? "Pengajuan Akses Guru BK"
                        : "Registrasi Siswa"
                        : "Buat Akun"}
                    </h1>

                    <p className="tp-reg-description">
                    {step === 1
                        ? isCounselor
                        ? "Lengkapi identitas dan informasi sekolah untuk mengajukan akses Guru BK."
                        : "Lengkapi informasi dirimu untuk membuat akun siswa."
                        : "Gunakan email aktif untuk verifikasi dan keamanan akun."}
                    </p>

                    <form
                    onSubmit={next}
                    className="tp-reg-form"
                    >
                    {step === 1 ? (
                        <div
                        className={
                            isCounselor
                            ? "tp-reg-fields"
                            : "tp-reg-fields tp-reg-two-col"
                        }
                        >
                        <label>
                            Nama Lengkap <b>*</b>
                            <input
                            value={data.name}
                            onChange={(e) =>
                                update(
                                "name",
                                e.target.value
                                )
                            }
                            placeholder="Masukkan nama lengkap"
                            required
                            />
                        </label>

                        <label>
                            {isCounselor
                            ? "NIP/NUPTK (jika tersedia)"
                            : "NISN"}{" "}
                            {!isCounselor && <b>*</b>}

                            <input
                            value={data.number}
                            onChange={(e) =>
                                update(
                                "number",
                                e.target.value
                                )
                            }
                            placeholder={
                                isCounselor
                                ? "Masukkan NIP/NUPTK"
                                : "Masukkan NISN"
                            }
                            inputMode="numeric"
                            required={!isCounselor}
                            />
                        </label>

                        <label>
                            {isCounselor
                            ? "Nama Sekolah"
                            : "Asal Sekolah"}{" "}
                            <b>*</b>

                            {isLive ? (
                            <select
                                value={data.school}
                                onChange={(e) => update("school", e.target.value)}
                                required
                            >
                                <option value="">Pilih sekolah</option>
                                {schools.map((sc) => (
                                <option key={sc.id} value={sc.id}>
                                    {sc.name}{sc.city ? ` (${sc.city})` : ""}
                                </option>
                                ))}
                            </select>
                            ) : (
                            <input
                                value={data.school}
                                onChange={(e) =>
                                    update(
                                    "school",
                                    e.target.value
                                    )
                                }
                                placeholder="Masukkan nama sekolah"
                                required
                                />
                            )}
                        </label>

                        {!isCounselor && (
                            <label>
                            Kelas <b>*</b>

                            <select
                                value={data.className}
                                onChange={(e) =>
                                update(
                                    "className",
                                    e.target.value
                                )
                                }
                                required
                            >
                                <option value="">
                                Pilih kelas
                                </option>
                                <option value="X">
                                X (10)
                                </option>
                                <option value="XI">
                                XI (11)
                                </option>
                                <option value="XII">
                                XII (12)
                                </option>
                            </select>
                            </label>
                        )}
                        </div>
                    ) : (
                        <div className="tp-reg-fields">
                        <label>
                            Email <b>*</b>

                            <input
                            type="email"
                            value={data.email}
                            onChange={(e) =>
                                update(
                                "email",
                                e.target.value
                                )
                            }
                            placeholder="nama@gmail.com"
                            autoComplete="email"
                            required
                            />
                        </label>

                        <label>
                            Kata Sandi <b>*</b>

                            <input
                            type={
                                showPassword
                                ? "text"
                                : "password"
                            }
                            minLength={8}
                            value={data.password}
                            onChange={(e) =>
                                update(
                                "password",
                                e.target.value
                                )
                            }
                            placeholder="Minimal 8 karakter"
                            autoComplete="new-password"
                            required
                            />
                        </label>

                        <label>
                            Konfirmasi Kata Sandi{" "}
                            <b>*</b>

                            <input
                            type={
                                showPassword
                                ? "text"
                                : "password"
                            }
                            value={data.confirm}
                            onChange={(e) =>
                                update(
                                "confirm",
                                e.target.value
                                )
                            }
                            placeholder="Ulangi kata sandi"
                            autoComplete="new-password"
                            required
                            />
                        </label>

                        <label className="tp-reg-toggle">
                            <input
                            type="checkbox"
                            checked={showPassword}
                            onChange={(e) =>
                                setShowPassword(
                                e.target.checked
                                )
                            }
                            />
                            Tampilkan kata sandi
                        </label>

                        {isLive && (
                        <label className="tp-reg-toggle">
                            <input
                            type="checkbox"
                            checked={consent}
                            onChange={(e) => setConsent(e.target.checked)}
                            />
                            Saya menyetujui penggunaan data akademik dan profil saya untuk analisis rekomendasi di TrackPath.
                        </label>
                        )}
                        </div>
                    )}

                    {notice && (
                        <p
                        className="tp-reg-error"
                        role="alert"
                        >
                        {notice}
                        </p>
                    )}

                    <button
                        className="tp-reg-primary"
                        type="submit"
                        disabled={busy}
                    >
                        {busy ? "Memproses..." : <>Lanjutkan <span>→</span></>}
                    </button>
                    </form>
                </>
                )}

                {step === 3 && isLive && (
                <div className="tp-reg-confirm">
                    <span className="tp-reg-mail-icon">✉</span>
                    <h1>Cek Email Kamu</h1>
                    <p>Kami mengirim tautan verifikasi ke</p>
                    <strong className="tp-reg-email">{data.email}</strong>
                    <p>
                    {isCounselor
                        ? "Setelah verifikasi, akses Guru BK tetap menunggu persetujuan pengelola sebelum dapat dipakai."
                        : "Klik tautan di email tersebut, lalu masuk dengan email dan kata sandimu. Periksa folder spam bila belum terlihat."}
                    </p>
                    <button type="button" className="tp-reg-primary" onClick={() => setPage("login")}>
                    Ke Halaman Masuk →
                    </button>
                </div>
                )}

                {step === 3 && !isLive && (
                <div className="tp-reg-confirm">
                    <span className="tp-reg-mail-icon">
                    ✉
                    </span>

                    <h1>Verifikasi Email</h1>

                    <p>
                    Kami menyiapkan simulasi
                    verifikasi untuk
                    </p>

                    <strong className="tp-reg-email">
                    {data.email}
                    </strong>

                    <p>
                    Dalam prototipe ini belum ada
                    email sungguhan yang dikirim.
                    Klik tombol di bawah untuk
                    mensimulasikan verifikasi.
                    </p>

                    <button
                    type="button"
                    className="tp-reg-primary"
                    onClick={() => {
                        setVerified(true);
                        setStep(4);
                    }}
                    >
                    Simulasikan Verifikasi Email →
                    </button>

                    <button
                    type="button"
                    className="tp-reg-back tp-reg-inline-back"
                    onClick={goBack}
                    >
                    ← Kembali ke Buat Akun
                    </button>
                </div>
                )}

                {step === 4 && verified && (
                <div className="tp-reg-confirm">
                    <span className="tp-reg-success-icon">
                    ✓
                    </span>

                    <h1>
                    {isCounselor
                        ? "Pengajuan Berhasil Dibuat!"
                        : "Akun Berhasil Diverifikasi!"}
                    </h1>

                    <p>
                    {isCounselor
                        ? "Simulasi pengajuan Guru BK selesai. Akses belum aktif dan harus menunggu persetujuan pengelola."
                        : "Simulasi pendaftaran siswa selesai. Kamu bisa kembali ke halaman masuk untuk mencoba akun demo."}
                    </p>

                    <button
                    type="button"
                    className="tp-reg-primary"
                    onClick={() => setPage("login")}
                    >
                    Kembali ke Login →
                    </button>
                </div>
                )}
            </div>
            </section>
        )}
        </main>
    );
}