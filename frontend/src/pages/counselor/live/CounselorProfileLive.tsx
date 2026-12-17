import { getSupabase } from "../../../lib/api";
import { initials } from "../../../lib/counselor";
import { useReady } from "../../../lib/session";
import { useAsync } from "../../../lib/useAsync";
import { ErrorBox, Loading } from "../../student/live/Notice";

export default function CounselorProfileLive() {
  const { userId, profile, email } = useReady();
  const { data, loading, error, reload } = useAsync(async () => {
    const { data, error } = await getSupabase().from("counselors").select("nip_nuptk, position, phone, status").eq("id", userId).maybeSingle();
    if (error) throw new Error(error.message);
    return data as { nip_nuptk: string | null; position: string | null; phone: string | null; status: string } | null;
  }, [userId]);
  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const rows: [string, string][] = [
    ["Nama", profile.full_name], ["Email", email], ["NIP/NUPTK", data?.nip_nuptk ?? "-"], ["Jabatan", data?.position ?? "-"], ["Telepon", data?.phone ?? "-"], ["Status akun", "Disetujui"],
  ];
  return (
    <div className="bk-page">
      <div className="bk-page-header"><div><div className="bk-eyebrow">AKUN GURU BK</div><h1>Profil Guru BK</h1><p>Identitas akunmu. Perubahan data dilakukan lewat admin TrackPath.</p></div></div>
      <section className="bk-card">
        <div className="bk-student-hero-left" style={{ marginBottom: 16 }}><div className="bk-hero-avatar">{initials(profile.full_name)}</div><div><h2>{profile.full_name}</h2><p>Guru BK</p></div></div>
        {rows.map(([k, v]) => (
          <div className="bk-perf-row" key={k}><span>{k}</span><b>{v}</b></div>
        ))}
      </section>
    </div>
  );
}
