import { useState } from "react";
import { Icon } from "../../components/ui/Shared";
import CardHead from "../../components/ui/CardHead";
import type { AppPage } from "../../types/navigation";
import type { Activity } from "../../types/student";

type ProfileProps = {
    activities: Activity[];
    setActivities: (activities: Activity[]) => void;
    navigate: (page: AppPage) => void;
};

const categories = [
    "OSIS",
    "Pramuka",
    "PMR",
    "KIR",
    "English Club",
    "Coding Club",
    "Basket",
    "Seni dan Musik",
    "Lainnya",
];

type DraftActivity = Omit<Activity, "id">;

const emptyDraft: DraftActivity = {
    name: "",
    category: "Coding Club",
    role: "",
    period: "",
    description: "",
};

export default function Profile({
    activities,
    setActivities,
    navigate,
    }: ProfileProps) {
    const [editing, setEditing] = useState(false);
    const [adding, setAdding] = useState(false);
    const [saved, setSaved] = useState(false);
    const [editingActivityId, setEditingActivityId] = useState<number | null>(null);
    const [draft, setDraft] = useState<DraftActivity>(emptyDraft);

    const startAdding = (category = "Coding Club") => {
        setDraft({ ...emptyDraft, category });
        setEditingActivityId(null);
        setAdding(true);
        setSaved(false);
    };

    const startEditingActivity = (activity: Activity) => {
        setDraft({
        name: activity.name,
        category: activity.category,
        role: activity.role,
        period: activity.period,
        description: activity.description,
        });
        setEditingActivityId(activity.id);
        setAdding(true);
        setSaved(false);
    };

    const saveActivity = () => {
        if (!draft.name.trim()) return;

        if (editingActivityId !== null) {
        setActivities(
            activities.map((activity) =>
            activity.id === editingActivityId
                ? { ...activity, ...draft }
                : activity,
            ),
        );
        } else {
        setActivities([...activities, { ...draft, id: Date.now() }]);
        }

        setDraft({ ...emptyDraft });
        setEditingActivityId(null);
        setAdding(false);
        setSaved(true);
    };

    const removeActivity = (id: number) => {
        setActivities(activities.filter((activity) => activity.id !== id));
        setSaved(true);
    };

    return (
        <div className="page-grid-profile">
        <aside className="card profile-summary">
            <div className="profile-avatar">
            AN
            <button type="button" aria-label="Ubah foto profil">
                <Icon name="edit" size={14} />
            </button>
            </div>

            <h2>Alya Nurfadila</h2>
            <p>Siswa · XII IPA 1</p>

            <span className="status-pill">
            <i /> Profil 90% lengkap
            </span>

            <div className="profile-facts">
            <span>
                NISN <strong>0086241973</strong>
            </span>
            <span>
                Sekolah <strong>SMAN 8 Jakarta</strong>
            </span>
            <span>
                Email <strong>alya.n@email.com</strong>
            </span>
            </div>

            <button
            type="button"
            className="btn secondary wide profile-academic-link"
            onClick={() => navigate("academic")}
            >
            Buka Data Akademik <Icon name="arrow" size={16} />
            </button>
        </aside>

        <div className="profile-forms">
            <section className="card form-card profile-personal-section">
            <CardHead
                title="Informasi Pribadi"
                subtitle="Data identitas utama akun TrackPath"
            />

            <button
                type="button"
                className="edit-button"
                onClick={() => {
                setEditing(!editing);
                setSaved(false);
                }}
            >
                <Icon name="edit" size={16} />
                {editing ? "Batal" : "Edit Profil"}
            </button>

            <div className="form-grid profile-grid">
                {[
                ["Nama Lengkap", "Alya Nurfadila"],
                ["NISN", "0086241973"],
                ["Sekolah", "SMAN 8 Jakarta"],
                ["Kelas", "XII IPA 1"],
                ["Email", "alya.n@email.com"],
                ].map(([label, value]) => (
                <label className="field" key={label}>
                    <span>{label}</span>
                    <input
                    key={`${label}-${editing}`}
                    defaultValue={value}
                    readOnly={!editing}
                    type={label === "Email" ? "email" : "text"}
                    />
                </label>
                ))}
            </div>

            {editing && (
                <button
                type="button"
                className="btn primary save-profile"
                onClick={() => {
                    setEditing(false);
                    setSaved(true);
                }}
                >
                Simpan Perubahan
                </button>
            )}
            </section>

            <section className="card form-card profile-interest-section">
            <CardHead
                title="Minat Akademik"
                subtitle="Konteks pendukung untuk eksplorasi pendidikan"
            />

            <div className="profile-subgroup">
                <span>Mata pelajaran favorit</span>
                <div className="chip-list">
                {["Informatika", "Matematika", "Bahasa Inggris"].map((item) => (
                    <button className="selected" type="button" key={item}>
                    {item} <Icon name="check" size={13} />
                    </button>
                ))}
                </div>
            </div>

            <div className="profile-subgroup">
                <span>Bidang studi yang diminati</span>
                <div className="chip-list">
                {["Teknologi", "Sains Data", "Desain Produk", "Bisnis"].map(
                    (item, index) => (
                    <button
                        type="button"
                        className={index < 2 ? "selected" : ""}
                        key={item}
                    >
                        {item}
                    </button>
                    ),
                )}
                </div>
            </div>
            </section>

            <section className="card form-card extracurricular-profile-section">
            <CardHead
                title="Kegiatan Ekstrakurikuler"
                subtitle="Tambahkan pengalaman organisasi dan kegiatan di luar kelas"
            />

            <button
                type="button"
                className="edit-button add-activity-button"
                onClick={() => {
                if (adding) {
                    setAdding(false);
                    setEditingActivityId(null);
                } else {
                    startAdding();
                }
                }}
            >
                {adding ? "Batal Tambah Kegiatan" : "+ Tambah Kegiatan"}
            </button>

            <div className="activity-category-list">
                {categories.map((category) => (
                <button
                    type="button"
                    key={category}
                    className={
                    activities.some((activity) => activity.category === category)
                        ? "active"
                        : ""
                    }
                    onClick={() => startAdding(category)}
                >
                    {category}
                </button>
                ))}
            </div>

            {adding && (
                <div className="activity-editor">
                <label className="field">
                    <span>Nama Kegiatan</span>
                    <input
                    value={draft.name}
                    onChange={(event) =>
                        setDraft({ ...draft, name: event.target.value })
                    }
                    placeholder="Contoh: Klub Robotika"
                    />
                </label>

                <label className="field">
                    <span>Kategori</span>
                    <select
                    value={draft.category}
                    onChange={(event) =>
                        setDraft({ ...draft, category: event.target.value })
                    }
                    >
                    {categories.map((category) => (
                        <option key={category} value={category}>
                        {category}
                        </option>
                    ))}
                    </select>
                </label>

                <label className="field">
                    <span>Peran/Jabatan (opsional)</span>
                    <input
                    value={draft.role}
                    onChange={(event) =>
                        setDraft({ ...draft, role: event.target.value })
                    }
                    placeholder="Contoh: Ketua"
                    />
                </label>

                <label className="field">
                    <span>Periode (opsional)</span>
                    <input
                    value={draft.period}
                    onChange={(event) =>
                        setDraft({ ...draft, period: event.target.value })
                    }
                    placeholder="Contoh: 2024–2025"
                    />
                </label>

                <label className="field activity-description">
                    <span>Deskripsi singkat (opsional)</span>
                    <input
                    value={draft.description}
                    onChange={(event) =>
                        setDraft({ ...draft, description: event.target.value })
                    }
                    placeholder="Ceritakan aktivitas atau kontribusimu"
                    />
                </label>

                <div className="activity-editor-actions">
                    <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                        setAdding(false);
                        setEditingActivityId(null);
                    }}
                    >
                    Batal
                    </button>

                    <button
                    type="button"
                    className="btn primary"
                    onClick={saveActivity}
                    disabled={!draft.name.trim()}
                    >
                    Simpan Kegiatan
                    </button>
                </div>
                </div>
            )}

            <div className="activity-entry-list">
                {activities.map((activity) => (
                <article className="activity-entry" key={activity.id}>
                    <div className="activity-entry-icon">
                    <Icon name="spark" size={19} />
                    </div>

                    <div>
                    <span>{activity.category}</span>
                    <h4>{activity.name}</h4>
                    <p>
                        {[activity.role, activity.period]
                        .filter(Boolean)
                        .join(" · ")}
                        {activity.description && ` — ${activity.description}`}
                    </p>
                    </div>

                    <div className="activity-entry-actions">
                    <button
                        type="button"
                        onClick={() => startEditingActivity(activity)}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => removeActivity(activity.id)}
                    >
                        Hapus
                    </button>
                    </div>
                </article>
                ))}
            </div>

            <p className="context-note">
                <Icon name="info" size={15} />
                Kegiatan ini digunakan sebagai konteks pendukung eksplorasi
                dan tidak diklaim memengaruhi prediksi model secara langsung.
            </p>
            </section>

            <section className="card form-card profile-bottom-grid">
            <div>
                <CardHead
                title="Prestasi dan Pengalaman"
                subtitle="Opsional"
                />

                <div className="achievement-item">
                <span className="achievement-icon">
                    <Icon name="spark" size={17} />
                </span>

                <div>
                    <strong>Finalis Lomba Robotik Nasional</strong>
                    <span>2024 · Tingkat nasional</span>
                </div>

                <button type="button">Edit</button>
                </div>
            </div>

            <div>
                <CardHead title="Target Karier" />

                <div className="career-mini">
                <Icon name="target" />

                <div>
                    <strong>Data Scientist</strong>
                    <span>Teknologi & Analitik</span>
                </div>

                <button type="button" onClick={() => navigate("career")}>
                    Edit
                </button>
                </div>
            </div>
            </section>

            {saved && (
            <div className="inline-success profile-save-feedback">
                <Icon name="check" size={16} />
                Perubahan profil berhasil disimpan.
            </div>
            )}
        </div>
        </div>
    );
}