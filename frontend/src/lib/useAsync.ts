import { useCallback, useEffect, useState } from "react";
import { ApiError } from "./api";

export function describeError(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 401) return "Sesi berakhir. Silakan masuk kembali.";
    if (e.status === 403) return "Kamu tidak berhak mengakses data ini.";
    if (e.status === 422) return e.message || "Data belum lengkap untuk dianalisis.";
    if (e.status === 503) return "Layanan analisis belum siap. Coba lagi sebentar lagi.";
    return e.message || `Kesalahan ${e.status}`;
  }
  if (e instanceof TypeError) return "Tidak dapat menghubungi server. Periksa koneksi internet.";
  return e instanceof Error ? e.message : "Terjadi kesalahan.";
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ loading: boolean; data: T | null; error: string | null }>({ loading: true, data: null, error: null });
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn().then(
      (data) => alive && setState({ loading: false, data, error: null }),
      (e) => alive && setState({ loading: false, data: null, error: describeError(e) }),
    );
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload };
}
