import { useState, type FormEvent } from "react";
import { useSession } from "../../lib/session";
import "../../styles/live.css";

export default function ResetPasswordLive() {
  const { setNewPassword, finishRecovery } = useSession();
  const [done, setDone] = useState(false);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    if (pw.length < 8) return setErr("Kata sandi minimal 8 karakter.");
    if (pw !== pw2) return setErr("Konfirmasi kata sandi tidak sama.");
    setBusy(true);
    const e2 = await setNewPassword(pw);
    setBusy(false);
    if (e2) setErr(e2);
    else setDone(true);
  }

  return (
    <main className="live" style={{ display: "grid", placeItems: "center", minHeight: "100vh", padding: 20 }}>
      {done ? (
        <div className="card form-card" style={{ width: "min(440px, 100%)", padding: 28 }}>
          <h2>Kata sandi diperbarui</h2>
          <p className="muted">Silakan masuk dengan kata sandi barumu.</p>
          <button type="button" className="btn primary wide" onClick={() => void finishRecovery()}>Ke Halaman Masuk</button>
        </div>
      ) : (
      <form className="card form-card" onSubmit={submit} style={{ width: "min(440px, 100%)", padding: 28 }}>
        <h2>Buat Kata Sandi Baru</h2>
        <p className="muted">Masukkan kata sandi baru untuk akun TrackPath-mu.</p>
        <label className="field"><span>Kata sandi baru</span>
          <input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required /></label>
        <label className="field" style={{ marginTop: 12 }}><span>Ulangi kata sandi</span>
          <input type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} required /></label>
        {err && <p role="alert" style={{ color: "#b3261e" }}>{err}</p>}
        <button type="submit" className="btn primary wide" disabled={busy} style={{ marginTop: 16 }}>{busy ? "Menyimpan..." : "Simpan Kata Sandi"}</button>
      </form>
      )}
    </main>
  );
}
