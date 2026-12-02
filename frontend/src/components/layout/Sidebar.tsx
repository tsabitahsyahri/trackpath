import type {
    AppPage,
    Role,
    StudentPage,
    CounselorPage,
} from "../../types/navigation";

import { Icon, Logo } from "../ui/Shared";

const studentNav: {
    id: StudentPage;
    label: string;
    icon: string;
}[] = [
    { id: "dashboard", label: "Beranda", icon: "grid" },
    { id: "academic", label: "Data Akademik", icon: "book" },
    { id: "major", label: "Prediksi Program Studi", icon: "spark" },
    { id: "university", label: "Rekomendasi Kampus", icon: "building" },
    { id: "career", label: "Target Karier", icon: "target" },
    { id: "skills", label: "Analisis Skill Gap", icon: "chart" },
];

const counselorNav: {
    id: CounselorPage;
    label: string;
    icon: string;
}[] = [
    { id: "counselor-dashboard", label: "Dashboard", icon: "grid" },
    { id: "monitoring", label: "Direktori Siswa", icon: "user" },
    { id: "counselor-profile", label: "Profil Saya", icon: "book" },
];

type SidebarProps = {
    role: Role;
    page: AppPage;
    navigate: (page: AppPage) => void;
    logout: () => void;
    open: boolean;
    setOpen: (open: boolean) => void;
};

export default function Sidebar({
    role,
    page,
    navigate,
    logout,
    open,
    setOpen,
    }: SidebarProps) {
    const navigation = role === "student" ? studentNav : counselorNav;

    return (
        <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-head">
            <Logo />

            <button
            type="button"
            className="icon-btn mobile-only"
            onClick={() => setOpen(false)}
            aria-label="Tutup sidebar"
            >
            <Icon name="close" />
            </button>
        </div>

        <nav aria-label="Navigasi utama">
            {navigation.map((item) => (
            <button
                type="button"
                key={item.id}
                className={page === item.id ? "active" : ""}
                onClick={() => {
                navigate(item.id);
                setOpen(false);
                }}
            >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {page === item.id && <i />}
            </button>
            ))}
        </nav>

        <div className="sidebar-bottom">
            <button
            type="button"
            className="logout"
            onClick={logout}
            >
            <Icon name="logout" size={19} />
            <span>Keluar</span>
            </button>
        </div>
        </aside>
    );
}