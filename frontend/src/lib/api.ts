// Klien tipis untuk backend TrackPath (FastAPI) dan Supabase Auth.
// Variabel .env frontend (JANGAN isi secret key di sini; lihat frontend/.env.example):
//   VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_API_BASE_URL
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const env = import.meta.env;

export const config = {
  apiBaseUrl: ((env.VITE_API_BASE_URL as string | undefined) ?? "").replace(/\/+$/, ""),
  supabaseUrl: ((env.VITE_SUPABASE_URL as string | undefined) ?? "").replace(/\/+$/, ""),
  supabaseKey: (env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? "",
};

let client: SupabaseClient | null = null;
/** Dibuat saat pertama dipakai, agar aplikasi tidak error di halaman yang tidak butuh Supabase bila variabel belum diisi. */
export function getSupabase(): SupabaseClient {
  if (!config.supabaseUrl || !config.supabaseKey) {
    throw new Error("VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY belum diisi.");
  }
  client ??= createClient(config.supabaseUrl, config.supabaseKey);
  return client;
}

export type Band = "Sangat cocok" | "Cocok" | "Cukup cocok" | "Kurang cocok" | "Tidak cocok";

export interface ClusterResult {
  rank: number;
  cluster_code: string; // TEK, KOM, SNS, KES, AGR, EKB, HSK, PSP, HBS
  cluster_name: string;
  band: Band;
  probability: number; // 0..1. Jangan ditampilkan sebagai "peluang diterima".
}
export interface PredictResponse {
  recommended: ClusterResult[]; // 1..3 klaster berpita positif; bila uncertain=true berisi peringkat 1 saja
  uncertain: boolean;
  all_clusters: ClusterResult[]; // 9 klaster, urut peringkat
  near_tie: boolean;
  semesters_used: number;
  low_data: boolean; // < 3 semester
  model_version: string;
  provenance: string; // "SYNTHETIC"
  disclaimer: string; // WAJIB ditampilkan
}
export interface ProgramResult {
  program: string; degree: string; university: string; university_abbr: string; city: string;
  cluster_code: string; similarity_score: number; neighbors: number; limited_data: boolean;
}
export interface UniversitiesResponse {
  programs: ProgramResult[]; semesters_used: number; low_data: boolean;
  model_version: string; provenance: string; note: string; disclaimer: string;
}
export interface SkillGapItem {
  skill: string; kind: string; required_level: number; current_level: number | null;
  assessed: boolean; gap: number; priority: "high" | "medium" | "low" | "none"; demand_share: number | null;
}
export interface SkillGapResponse {
  career: { id: string; name: string }; items: SkillGapItem[];
  summary: Record<"high" | "medium" | "low" | "none", number>;
  unassessed: number; readiness_pct: number; provenance: string; note: string; disclaimer: string;
}
export interface ModelHealth { models_loaded: boolean; model_version: string | null; supabase_configured: boolean }

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  if (!config.apiBaseUrl) throw new ApiError(0, "VITE_API_BASE_URL belum diisi.");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${config.apiBaseUrl}${path}`, { ...init, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, typeof body.detail === "string" ? body.detail : res.statusText);
  }
  return res.json() as Promise<T>;
}

async function authedPost<T>(path: string, body: unknown): Promise<T> {
  const { data } = await getSupabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new ApiError(401, "Belum login.");
  return request<T>(path, { method: "POST", body: JSON.stringify(body) }, token);
}

export const fetchModelHealth = () => request<ModelHealth>("/health/models");

// studentId = auth.users.id siswa. Siswa hanya boleh miliknya sendiri; Guru BK hanya siswa satu sekolahnya (403 bila tidak).
export const predictStudyProgram = (studentId: string) =>
  authedPost<PredictResponse>("/predict/study-program", { student_id: studentId });
export const recommendUniversities = (studentId: string) =>
  authedPost<UniversitiesResponse>("/recommend/universities", { student_id: studentId });
export const analyzeSkillGap = (studentId: string, careerId: string) =>
  authedPost<SkillGapResponse>("/analyze/skill-gap", { student_id: studentId, career_id: careerId });
