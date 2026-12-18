import { isLive } from "../../lib/mode";
import "../../styles/live.css";
import { useState, type ReactNode } from "react";
import type { AppPage, Role } from "../../types/navigation";
import { Icon } from "../ui/Shared";
import Sidebar from "./Sidebar";

const pageTitles: Record<AppPage, string> = {
    dashboard: "Beranda",
    profile: "Profil Saya",
    academic: "Data Akademik",
    major: "Prediksi Program Studi",
    university: "Rekomendasi Kampus",
    career: "Target Karier",
    skills: "Analisis Skill Gap",
    "counselor-dashboard": "Dashboard Guru BK",
    monitoring: "Direktori Siswa",
    "counselor-profile": "Profil Guru BK",
    "student-detail": "Detail Siswa",
    "program-detail": "Detail Program Studi",
    "edit-academic": "Perbarui Nilai",
};

type ShellProps = {
    role: Role;
    page: AppPage;
    navigate: (page: AppPage) => void;
    logout: () => void;
    userInitials?: string;
    children: ReactNode;
};

export default function Shell({
    role,
    page,
    navigate,
    logout,
    userInitials,
    children,
    }: ShellProps) {
    const [open, setOpen] = useState(false);
    const [toast, setToast] = useState(false);

    const title = pageTitles[page];

    return (
        <div className="app-shell">
        <Sidebar
            role={role}
            page={page}
            navigate={navigate}
            logout={logout}
            open={open}
            setOpen={setOpen}
        />

        {open && (
            <div
            className="sidebar-overlay"
            onClick={() => setOpen(false)}
            />
        )}

        <section className="main-area">
            <header className="topbar">
            <div className="topbar-title">
                <button
                type="button"
                className="icon-btn mobile-menu"
                onClick={() => setOpen(true)}
                aria-label="Buka menu"
                >
                <Icon name="menu" />
                </button>

                <h2>{title}</h2>
            </div>

            <div className="top-actions">
                {!isLive && (
                <div className="header-search">
                <Icon name="search" size={18} />
                <input
                    type="search"
                    placeholder="Cari apa saja..."
                    aria-label="Pencarian"
                />
                </div>
                )}

                <button
                type="button"
                className="icon-btn"
                onClick={() => setToast(true)}
                aria-label="Notifikasi"
                >
                <Icon name="bell" size={19} />
                {!isLive && <i />}
                </button>

                {role === "student" ? (
                <button
                    type="button"
                    className="top-avatar profile-trigger"
                    onClick={() => navigate("profile")}
                    aria-label="Buka Profil Saya"
                    title="Profil Saya"
                >
                    {userInitials ?? "AN"}
                </button>
                ) : (
                <button
                    type="button"
                    className="top-avatar profile-trigger"
                    onClick={() => navigate("counselor-profile")}
                    aria-label="Buka Profil Guru BK"
                    title="Profil Guru BK"
                >
                    {userInitials ?? "RS"}
                </button>
                )}
            </div>
            </header>

            <div className="content"><div className={isLive ? "live" : undefined}>{children}</div></div>
        </section>

        {toast && (
            <div className="toast">
            <div className="toast-icon">
                <Icon name="bell" />
            </div>

            <div>
                <strong>Tidak ada notifikasi baru</strong>
                <span>Kamu sudah melihat semua pembaruan.</span>
            </div>

            <button
                type="button"
                onClick={() => setToast(false)}
                aria-label="Tutup notifikasi"
            >
                <Icon name="close" size={16} />
            </button>
            </div>
        )}
        </div>
    );
}