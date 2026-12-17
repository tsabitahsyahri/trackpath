import { Icon } from "../../../components/ui/Shared";
import StatCard from "../../../components/ui/StatCard";
import type { AppPage } from "../../../types/navigation";
import { analyzeSkillGap, predictStudyProgram } from "../../../lib/api";
import { useReady } from "../../../lib/session";
import { useAsync } from "../../../lib/useAsync";

export default function DashboardLive({ navigate }: { navigate: (p: AppPage) => void }) {
  const { userId, profile, student } = useReady();
  const careerId = student?.career_target_id ?? null;
  const pred = useAsync(() => predictStudyProgram(userId), [userId]);
  const gap = useAsync(async () => (careerId ? analyzeSkillGap(userId, careerId) : null), [userId, careerId]);
  const top = pred.data?.recommended[0];

  return (
    <>
      <div className="welcome-banner">
        <div>
          <span className="eyebrow">DASBOR SISWA</span>
          <h1>Selamat datang, {profile.full_name}!</h1>
          <p>Lengkapi nilai dan pilih target kariermu untuk melihat analisis yang lebih akurat.</p>
          {student?.class_name && <span className="welcome-school">{student.class_name}</span>}
          <button className="btn primary" onClick={() => navigate("academic")}>Isi Nilai Rapor <Icon name="arrow" size={18} /></button>
        </div>
      </div>
      <div className="stat-grid">
        <StatCard icon="spark" color="purple" label="Bidang teratas"
          value={pred.loading ? "..." : top ? top.cluster_name : "-"}
          detail={top ? top.band : pred.error ?? "Belum ada hasil"} />
        <StatCard icon="chart" color="mint" label="Semester terisi"
          value={pred.data ? String(pred.data.semesters_used) : "-"}
          detail={pred.data?.low_data ? "Data masih sedikit" : "Dari 5 semester"} />
        <StatCard icon="target" color="peach" label="Target karier"
          value={careerId ? (gap.data?.career.name ?? "...") : "Belum dipilih"}
          detail={careerId ? "Dapat diubah kapan saja" : "Pilih di menu Karier"} />
        <StatCard icon="check" color="purple" label="Kesiapan karier"
          value={gap.data ? `${Math.round(gap.data.readiness_pct)}%` : "-"}
          detail="Estimasi, belum diverifikasi" />
      </div>
    </>
  );
}
