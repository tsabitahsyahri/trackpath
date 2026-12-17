import { config } from "./api";

/** true = tersambung ke Supabase + backend (login nyata). false = prototipe demo dengan data simulasi. */
export const isLive = Boolean(config.supabaseUrl && config.supabaseKey) && import.meta.env.VITE_DEMO_MODE !== "true";
