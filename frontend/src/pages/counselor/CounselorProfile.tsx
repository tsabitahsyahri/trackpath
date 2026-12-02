import { useState } from "react";
import { counselorProfile } from "../../data/counselorData";

export default function CounselorProfile() {
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bk-profile") || "null") || counselorProfile;
    } catch {
      return counselorProfile;
    }
  });
  const [editing, setEditing] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [prefs, setPrefs] = useState<{
    incomplete: boolean;
    newAnalysis: boolean;
    needsGuidance: boolean;
  }>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("bk-notif-prefs") || "null") || {
          incomplete: true,
          newAnalysis: true,
          needsGuidance: true,
        }
      );
    } catch {
      return { incomplete: true, newAnalysis: true, needsGuidance: true };
    }
  });

  function toggleEditSave() {
    if (editing) {
      localStorage.setItem("bk-profile", JSON.stringify(profile));
      setEditing(false);
      setSavedMsg("Perubahan profil tersimpan.");
      setTimeout(() => setSavedMsg(""), 2500);
    } else {
      setEditing(true);
    }
  }

  function togglePref(key: keyof typeof prefs) {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem("bk-notif-prefs", JSON.stringify(next));
  }

  return (
    <div className="bk-page">
      <div className="bk-page-header">
        <div>
          <div className="bk-eyebrow">AKUN GURU BK</div>
          <h1>Profil Guru BK</h1>
          <p>Kelola identitas, informasi sekolah, dan preferensi notifikasi.</p>
        </div>
      </div>

      <div className="bk-profile-grid">
        <aside className="bk-card bk-profile-summary">
          <div className="bk-profile-avatar-lg">{profile.initials || "RS"}</div>
          <h2>{profile.name}</h2>
          <p>{profile.role}</p>
          <span className="bk-verified-pill">Terverifikasi Sekolah</span>

          <div className="bk-profile-stats">
            <div>
              <strong>{counselorProfile.stats.totalStudents}</strong>
              <span>Siswa</span>
            </div>
            <div>
              <strong>{counselorProfile.stats.classes}</strong>
              <span>Kelas</span>
            </div>
            <div>
              <strong>{counselorProfile.stats.sessions}</strong>
              <span>Sesi</span>
            </div>
          </div>
        </aside>

        <div className="bk-profile-right">
          <section className="bk-card">
            <div className="bk-card-head">
              <div>
                <h2>Informasi Pribadi</h2>
                <p>Data identitas dan kontak akun Guru BK</p>
              </div>
              <button type="button" className="bk-outline-btn" onClick={toggleEditSave}>
                {editing ? "Simpan Profil" : "Edit Profil"}
              </button>
            </div>

            <div className="bk-form-grid">
              <div className="bk-field">
                <label>Nama Lengkap dan Gelar</label>
                <input
                  value={profile.name}
                  disabled={!editing}
                  onChange={(e) => setProfile((p: typeof profile) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="bk-field">
                <label>NIP / NUPTK</label>
                <input
                  value={profile.nip}
                  disabled={!editing}
                  onChange={(e) => setProfile((p: typeof profile) => ({ ...p, nip: e.target.value }))}
                />
              </div>
              <div className="bk-field">
                <label>Email</label>
                <input
                  type="email"
                  value={profile.email}
                  disabled={!editing}
                  onChange={(e) => setProfile((p: typeof profile) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="bk-field">
                <label>Nomor Telepon</label>
                <input
                  value={profile.phone}
                  disabled={!editing}
                  onChange={(e) => setProfile((p: typeof profile) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>

            {savedMsg && <div className="bk-toast">{savedMsg}</div>}

            <div className="bk-school-section">
              <div className="bk-school-label">SEKOLAH TERHUBUNG</div>
              <div className="bk-school-card">
                <div className="bk-school-badge">{profile.schoolInitials || "SN"}</div>
                <div className="bk-school-meta">
                  <b>{profile.school}</b>
                  <small>{profile.schoolMeta}</small>
                </div>
                <span className="bk-status-pill ok">Aktif</span>
              </div>
            </div>
          </section>

          <section className="bk-card">
            <div className="bk-card-head">
              <div>
                <h2>Preferensi Notifikasi</h2>
                <p>Atur informasi penting yang ingin diterima</p>
              </div>
            </div>

            <div className="bk-toggle-row">
              <div>
                <b>Data akademik siswa belum lengkap</b>
                <small>Ringkasan dikirim setiap minggu</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.incomplete}
                className={`bk-switch ${prefs.incomplete ? "on" : ""}`}
                onClick={() => togglePref("incomplete")}
              >
                <span className="bk-switch-thumb" />
              </button>
            </div>

            <div className="bk-toggle-row">
              <div>
                <b>Hasil analisis baru tersedia</b>
                <small>Notifikasi langsung di dashboard</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.newAnalysis}
                className={`bk-switch ${prefs.newAnalysis ? "on" : ""}`}
                onClick={() => togglePref("newAnalysis")}
              >
                <span className="bk-switch-thumb" />
              </button>
            </div>

            <div className="bk-toggle-row">
              <div>
                <b>Siswa membutuhkan pendampingan</b>
                <small>Notifikasi langsung di dashboard</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.needsGuidance}
                className={`bk-switch ${prefs.needsGuidance ? "on" : ""}`}
                onClick={() => togglePref("needsGuidance")}
              >
                <span className="bk-switch-thumb" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
