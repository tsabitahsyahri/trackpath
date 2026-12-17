import { getSupabase } from "./api";
import type { PredictResponse } from "./api";

export type OverviewRow = {
  student_id: string;
  full_name: string;
  nisn: string | null;
  class_name: string | null;
  avg_score: number | null;
  semesters_filled: number;
  analyzed: boolean;
  top: { name: string; band: string } | null;
};

/** Data nilai dianggap cukup bila minimal 3 semester (sama dengan batas low_data pada model). */
export const MIN_SEMESTERS = 3;
export const dataStatus = (r: { semesters_filled: number }) => (r.semesters_filled >= MIN_SEMESTERS ? "Data cukup" : "Data kurang");

export async function loadOverview(): Promise<OverviewRow[]> {
  const sb = getSupabase();
  const [ov, runs] = await Promise.all([
    sb.from("v_student_overview").select("student_id, full_name, nisn, class_name, avg_score, semesters_filled, analyzed").order("full_name"),
    sb.from("recommendation_runs").select("student_id, result, created_at").eq("pipeline", "study_program").order("created_at", { ascending: false }).limit(2000),
  ]);
  if (ov.error) throw new Error(ov.error.message);
  if (runs.error) throw new Error(runs.error.message);
  const top = new Map<string, { name: string; band: string }>();
  for (const r of runs.data ?? []) {
    if (top.has(r.student_id)) continue;
    const res = r.result as Partial<PredictResponse> | null;
    const first = res?.recommended?.[0];
    if (first) top.set(r.student_id, { name: first.cluster_name, band: first.band });
  }
  return (ov.data ?? []).map((o) => ({
    ...(o as Omit<OverviewRow, "top">),
    avg_score: o.avg_score === null ? null : Number(o.avg_score),
    top: top.get(o.student_id) ?? null,
  }));
}

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
