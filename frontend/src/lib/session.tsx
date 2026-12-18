import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getSupabase } from "./api";
import { isLive } from "./mode";

export type Profile = {
  id: string;
  role: "student" | "counselor" | "admin";
  full_name: string;
  school_id: string | null;
  is_active: boolean;
};
export type StudentRow = { class_name: string | null; grade_level: number | null; career_target_id: string | null };

export type SessionState =
  | { status: "loading" }
  | { status: "signedOut" }
  | { status: "recovery" }
  | { status: "blocked"; reason: "pending" | "rejected" | "inactive" | "no-profile" | "admin"; message: string }
  | { status: "ready"; userId: string; email: string; profile: Profile; student: StudentRow | null };

type Ctx = {
  state: SessionState;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  refreshStudent: () => Promise<void>;
  dismissBlocked: () => void;
  requestReset: (email: string) => Promise<string | null>;
  setNewPassword: (password: string) => Promise<string | null>;
  finishRecovery: () => Promise<void>;
};

const SessionContext = createContext<Ctx | null>(null);

async function computeState(userId: string, email: string): Promise<SessionState> {
  const sb = getSupabase();
  const { data: profile, error } = await sb
    .from("profiles")
    .select("id, role, full_name, school_id, is_active")
    .eq("id", userId)
    .maybeSingle();
  if (error) return { status: "blocked", reason: "no-profile", message: `Gagal memuat profil: ${error.message}` };
  if (!profile) return { status: "blocked", reason: "no-profile", message: "Profil akun tidak ditemukan. Hubungi admin TrackPath." };
  if (!profile.is_active) return { status: "blocked", reason: "inactive", message: "Akun ini dinonaktifkan." };
  if (profile.role === "admin") return { status: "ready", userId, email, profile: profile as Profile, student: null };

  if (profile.role === "counselor") {
    const { data: c } = await sb.from("counselors").select("status").eq("id", userId).maybeSingle();
    if (c?.status === "rejected") return { status: "blocked", reason: "rejected", message: "Pengajuan Guru BK belum disetujui." };
    if (c?.status !== "approved") return { status: "blocked", reason: "pending", message: "Akun Guru BK menunggu verifikasi." };
    return { status: "ready", userId, email, profile: profile as Profile, student: null };
  }

  const { data: student } = await sb.from("students").select("class_name, grade_level, career_target_id").eq("id", userId).maybeSingle();
  return { status: "ready", userId, email, profile: profile as Profile, student: (student as StudentRow | null) ?? null };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(isLive ? { status: "loading" } : { status: "signedOut" });
  const skipSignedOut = useRef(false);
  const recovery = useRef(false);

  useEffect(() => {
    if (!isLive) return;
    const sb = getSupabase();
    const { data } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") return;
      if (event === "PASSWORD_RECOVERY") {
        recovery.current = true;
        setState({ status: "recovery" });
        return;
      }
      if (recovery.current && session) return; // tetap di layar atur kata sandi baru
      if (!session) {
        if (skipSignedOut.current) { skipSignedOut.current = false; return; }
        setState({ status: "signedOut" });
        return;
      }
      // jangan memanggil API Supabase langsung di dalam callback ini (dapat menyebabkan deadlock)
      setTimeout(async () => {
        const next = await computeState(session.user.id, session.user.email ?? "");
        if (recovery.current) return;
        if (next.status === "blocked") {
          skipSignedOut.current = true;
          await sb.auth.signOut({ scope: "local" });
        }
        setState(next);
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    if (!error) return null;
    return /invalid login credentials/i.test(error.message)
      ? "Email atau kata sandi salah."
      : /email not confirmed/i.test(error.message)
        ? "Email belum dikonfirmasi."
        : `Gagal masuk: ${error.message}`;
  }, []);

  const requestReset = useCallback(async (email: string) => {
    const { error } = await getSupabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    if (!error) return null;
    return /rate limit/i.test(error.message)
      ? "Batas pengiriman email tercapai (server membatasi jumlah email per jam). Coba lagi sekitar satu jam lagi."
      : `Gagal mengirim tautan: ${error.message}`;
  }, []);

  const setNewPassword = useCallback(async (password: string) => {
    const sb = getSupabase();
    const { error } = await sb.auth.updateUser({ password });
    if (error) {
      return /different from the old/i.test(error.message)
        ? "Kata sandi baru harus berbeda dari yang lama."
        : /weak|at least|password/i.test(error.message)
          ? "Kata sandi terlalu lemah. Gunakan minimal 8 karakter dengan huruf dan angka."
          : `Gagal menyimpan: ${error.message}`;
    }
    return null;
  }, []);

  const finishRecovery = useCallback(async () => {
    recovery.current = false;
    skipSignedOut.current = true;
    await getSupabase().auth.signOut();
    setState({ status: "signedOut" });
  }, []);

  const signOut = useCallback(async () => {
    if (isLive) await getSupabase().auth.signOut();
    setState({ status: "signedOut" });
  }, []);

  const refreshStudent = useCallback(async () => {
    const cur = stateRef.current;
    if (cur.status !== "ready") return;
    const { data } = await getSupabase().from("students").select("class_name, grade_level, career_target_id").eq("id", cur.userId).maybeSingle();
    setState({ ...cur, student: (data as StudentRow | null) ?? cur.student });
  }, []);

  const dismissBlocked = useCallback(() => {
    setState((s) => (s.status === "blocked" ? { status: "signedOut" } : s));
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;

  const value = useMemo(() => ({ state, signIn, signOut, refreshStudent, dismissBlocked, requestReset, setNewPassword, finishRecovery }), [state, signIn, signOut, refreshStudent, dismissBlocked, requestReset, setNewPassword, finishRecovery]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Ctx {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession harus dipakai di dalam <SessionProvider>.");
  return ctx;
}

/** Untuk halaman yang hanya tampil setelah login: kembalikan sesi siap pakai. */
export function useReady() {
  const { state, refreshStudent } = useSession();
  if (state.status !== "ready") throw new Error("Sesi belum siap.");
  return { ...state, refreshStudent };
}
