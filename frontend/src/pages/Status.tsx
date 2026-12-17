import { useEffect, useState, type FormEvent } from "react";
import "./Status.css";
import {
  ApiError, config, fetchModelHealth, getSupabase, predictStudyProgram,
  type ModelHealth, type PredictResponse,
} from "../lib/api";

type State = "wait" | "ok" | "fail";
interface Row { state: State; title: string; detail: string }

const host = (u: string) => { try { return new URL(u).host; } catch { return u || "(kosong)"; } };

/** Halaman diagnostik /status: memeriksa variabel .env, backend + CORS, Supabase Auth, dan (opsional) login + prediksi. */
export default function Status() {
  const [envRow, setEnvRow] = useState<Row>({ state: "wait", title: "Variabel lingkungan", detail: "memeriksa…" });
  const [apiRow, setApiRow] = useState<Row>({ state: "wait", title: "Backend dan CORS", detail: "memeriksa…" });
  const [authRow, setAuthRow] = useState<Row>({ state: "wait", title: "Supabase Auth", detail: "memeriksa…" });
  const [flow, setFlow] = useState<Row | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const missing = [
      !config.apiBaseUrl && "VITE_API_BASE_URL",
      !config.supabaseUrl && "VITE_SUPABASE_URL",
      !config.supabaseKey && "VITE_SUPABASE_PUBLISHABLE_KEY",
    ].filter(Boolean);
    const keyLooksSecret = config.supabaseKey.startsWith("sb_secret_");
    if (missing.length || keyLooksSecret) {
      setEnvRow({
        state: "fail", title: "Variabel lingkungan",
        detail: keyLooksSecret
          ? "VITE_SUPABASE_PUBLISHABLE_KEY berisi SECRET key. Segera ganti dengan publishable key dan putar (rotate) secret key."
          : `Belum terisi: ${missing.join(", ")}. Setelah menambah variabel, build ulang.`,
      });
    } else {
      setEnvRow({ state: "ok", title: "Variabel lingkungan", detail: `API: ${host(config.apiBaseUrl)} · Supabase: ${host(config.supabaseUrl)}` });
    }

    fetchModelHealth()
      .then((h: ModelHealth) => setApiRow({
        state: h.models_loaded && h.supabase_configured ? "ok" : "fail", title: "Backend dan CORS",
        detail: `model dimuat: ${h.models_loaded} · Supabase terkonfigurasi: ${h.supabase_configured} · versi: ${h.model_version ?? "-"}`,
      }))
      .catch((e: unknown) => setApiRow({
        state: "fail", title: "Backend dan CORS",
        detail: e instanceof ApiError
          ? `${e.status}: ${e.message}`
          : "Gagal menghubungi backend. Periksa VITE_API_BASE_URL dan CORS_ORIGINS di backend (harus memuat alamat situs ini, tanpa garis miring akhir).",
      }));

    if (config.supabaseUrl && config.supabaseKey) {
      fetch(`${config.supabaseUrl}/auth/v1/health`, { headers: { apikey: config.supabaseKey } })
        .then(async (r) => setAuthRow({
          state: r.ok ? "ok" : "fail", title: "Supabase Auth",
          detail: r.ok ? "dapat dijangkau" : `status ${r.status}. Periksa URL dan publishable key.`,
        }))
        .catch(() => setAuthRow({ state: "fail", title: "Supabase Auth", detail: "tidak dapat dijangkau dari browser." }));
    } else {
      setAuthRow({ state: "fail", title: "Supabase Auth", detail: "variabel Supabase belum terisi." });
    }
  }, []);

  async function runFlow(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    setBusy(true); setResult(null); setFlow({ state: "wait", title: "Login dan prediksi", detail: "berjalan…" });
    try {
      const sb = getSupabase();
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !data.user) throw new Error(`Login gagal: ${error?.message ?? "tanpa pengguna"}`);
      const res = await predictStudyProgram(data.user.id);
      setResult(res);
      setFlow({ state: "ok", title: "Login dan prediksi", detail: `login sebagai ${email}; backend menjawab ${res.recommended.length} klaster rekomendasi.` });
    } catch (err) {
      const msg = err instanceof ApiError ? `${err.status}: ${err.message}` : err instanceof Error ? err.message : "kesalahan tak dikenal";
      setFlow({ state: "fail", title: "Login dan prediksi", detail: msg });
    } finally {
      await getSupabase().auth.signOut().catch(() => undefined); // kata sandi tidak disimpan; sesi dibersihkan
      setBusy(false);
    }
  }

  const rows = [envRow, apiRow, authRow];
  return (
    <main className="status-page">
      <h1>Status koneksi TrackPath</h1>
      <p className="muted">Halaman diagnostik. Tidak menampilkan kunci apa pun. Hasil model saat ini berasal dari data sintetis.</p>
      {rows.map((r) => (
        <div className="check" key={r.title}>
          <i className={`dot ${r.state}`} aria-hidden />
          <div><b>{r.title}</b><span>{r.detail}</span></div>
        </div>
      ))}

      <form onSubmit={runFlow}>
        <b>Uji menyeluruh (opsional)</b>
        <span className="muted" style={{ margin: 0 }}>Masuk dengan akun demo siswa, lalu minta prediksi dari backend. Kata sandi hanya dipakai sekali dan tidak disimpan.</span>
        <label>Email<input name="email" type="email" defaultValue="siswa01@demo.example.com" required /></label>
        <label>Kata sandi<input name="password" type="password" autoComplete="off" required /></label>
        <button type="submit" disabled={busy}>{busy ? "Menguji…" : "Jalankan uji"}</button>
      </form>
      {flow && (
        <div className="check">
          <i className={`dot ${flow.state}`} aria-hidden />
          <div><b>{flow.title}</b><span>{flow.detail}</span></div>
        </div>
      )}
      {result && (
        <>
          <pre>{result.recommended.map((c) => `${c.rank}. ${c.cluster_name} (${c.band})`).join("\n")}{result.uncertain ? "\n[belum cukup yakin]" : ""}</pre>
          <p className="muted">{result.disclaimer}</p>
        </>
      )}
    </main>
  );
}
