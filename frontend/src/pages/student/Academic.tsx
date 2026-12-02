import { useEffect, useState } from "react";
import { Icon } from "../../components/ui/Shared";
import CardHead from "../../components/ui/CardHead";
import type { AppPage } from "../../types/navigation";
import type { Activity } from "../../types/student";

type AcademicProps = {
  navigate: (page: AppPage) => void;
  grades: number[][];
  setGrades: (grades: number[][]) => void;
  activities: Activity[];
  setActivities: (activities: Activity[]) => void;
};

const subjects = [
  "Matematika",
  "Bahasa Indonesia",
  "Bahasa Inggris",
  "Fisika",
  "Kimia",
  "Biologi",
  "Informatika",
];

const emptyActivity = {
  name: "",
  category: "Ekstrakurikuler",
  role: "",
  period: "",
  description: "",
};

export default function Academic({
  navigate,
  grades,
  setGrades,
  activities,
  setActivities,
}: AcademicProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftGrades, setDraftGrades] = useState<number[][]>([]);
  const [draftActivities, setDraftActivities] = useState<Activity[]>([]);

  const [showActivityForm, setShowActivityForm] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<number | null>(null);
  const [activityForm, setActivityForm] = useState({ ...emptyActivity });

  const [validation, setValidation] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
  if (!saved) return;

  const timeout = window.setTimeout(() => {
    setSaved(false);
  }, 3000);

  return () => window.clearTimeout(timeout);
}, [saved]);

  const totalGrades = subjects.length * 5;

  const filledValues = grades
    .flat()
    .filter(Number.isFinite).length;

  const completion = Math.round(
    (filledValues / totalGrades) * 100
  );

  const semesterStatus = [0, 1, 2, 3, 4].map(
    (semester) =>
      grades.every((subject) =>
        Number.isFinite(subject?.[semester])
      )
  );

  const completeSemesters = semesterStatus.filter(Boolean).length;

  const displayedGrades = isEditing ? draftGrades : grades;
  const displayedActivities = isEditing ? draftActivities : activities;

  const startEditing = () => {
    setDraftGrades(grades.map((row) => [...row]));
    setDraftActivities(activities.map((activity) => ({ ...activity })));

    setIsEditing(true);
    setShowActivityForm(false);
    setEditingActivityId(null);
    setActivityForm({ ...emptyActivity });
    setValidation("");
    setSaved(false);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setDraftGrades([]);
    setDraftActivities([]);
    setShowActivityForm(false);
    setEditingActivityId(null);
    setActivityForm({ ...emptyActivity });
    setValidation("");
  };

  const updateGrade = (
    subjectIndex: number,
    semesterIndex: number,
    value: string
  ) => {
    setDraftGrades((previous) => {
      const next = previous.map((row) => [...row]);

      next[subjectIndex][semesterIndex] =
        value === "" ? Number.NaN : Number(value);

      return next;
    });

    setValidation("");
  };

  const startAddingActivity = () => {
    setEditingActivityId(null);
    setActivityForm({ ...emptyActivity });
    setShowActivityForm(true);
    setValidation("");
  };

  const startEditingActivity = (activity: Activity) => {
    setEditingActivityId(activity.id);
    setActivityForm({
      name: activity.name,
      category: activity.category,
      role: activity.role,
      period: activity.period,
      description: activity.description,
    });
    setShowActivityForm(true);
    setValidation("");
  };

  const cancelActivityForm = () => {
    setShowActivityForm(false);
    setEditingActivityId(null);
    setActivityForm({ ...emptyActivity });
  };

  const applyActivityForm = () => {
    if (!activityForm.name.trim()) {
      setValidation("Nama kegiatan wajib diisi.");
      return;
    }

    if (!activityForm.category.trim()) {
      setValidation("Jenis kegiatan wajib dipilih.");
      return;
    }

    const activityData = {
      name: activityForm.name.trim(),
      category: activityForm.category,
      role: activityForm.role.trim(),
      period: activityForm.period.trim(),
      description: activityForm.description.trim(),
    };

    if (editingActivityId !== null) {
      setDraftActivities((previous) =>
        previous.map((activity) =>
          activity.id === editingActivityId
            ? { ...activity, ...activityData }
            : activity
        )
      );
    } else {
      const nextId =
        Math.max(
          0,
          ...activities.map((activity) => activity.id),
          ...draftActivities.map((activity) => activity.id)
        ) + 1;

      setDraftActivities((previous) => [
        ...previous,
        { id: nextId, ...activityData },
      ]);
    }

    cancelActivityForm();
    setValidation("");
  };

  const deleteActivity = (activityId: number) => {
    const confirmed = window.confirm(
      "Hapus kegiatan ini dari daftar perubahan?"
    );

    if (!confirmed) return;

    setDraftActivities((previous) =>
      previous.filter((activity) => activity.id !== activityId)
    );

    if (editingActivityId === activityId) {
      cancelActivityForm();
    }
  };

  const saveChanges = () => {
    if (showActivityForm) {
      setValidation(
        "Selesaikan atau batalkan formulir kegiatan terlebih dahulu."
      );
      return;
    }

    const invalidGrades = draftGrades
      .flat()
      .some(
        (grade) =>
          Number.isFinite(grade) &&
          (!Number.isInteger(grade) || grade < 0 || grade > 100)
      );

    if (invalidGrades) {
      setValidation(
        "Nilai harus berupa bilangan bulat antara 0 dan 100."
      );
      return;
    }

    setGrades(draftGrades.map((row) => [...row]));
    setActivities(
      draftActivities.map((activity) => ({ ...activity }))
    );

    setIsEditing(false);
    setShowActivityForm(false);
    setValidation("");
    setSaved(true);
  };

  const analyze = () => {
    if (isEditing) {
      setValidation(
        "Simpan atau batalkan perubahan sebelum menjalankan analisis."
      );
      return;
    }

    if (completion < 100) {
      setValidation(
        `Masih ada ${totalGrades - filledValues} nilai yang belum diisi. Lengkapi data sebelum analisis.`
      );
      return;
    }

    setValidation("");
    navigate("major");
  };

  return (
    <>
      <section className="academic-progress card">
        <div>
          <span>KELENGKAPAN DATA AKADEMIK</span>

          <strong>
            {completeSemesters} dari 5 semester sudah terisi
          </strong>

          <div className="semester-dots">
            {[1, 2, 3, 4, 5].map((semester) => (
              <i
                key={semester}
                className={
                  semesterStatus[semester - 1]
                    ? "complete"
                    : "missing"
                }
              >
                {semesterStatus[semester - 1] ? (
                  <Icon name="check" size={13} />
                ) : (
                  semester
                )}
              </i>
            ))}
          </div>
        </div>

        
<div
  className="completion-ring"
  style={{
    background: `conic-gradient(
      var(--purple) ${completion}%,
      #e9e3f7 ${completion}% 100%
    )`,
  }}
  aria-label={`Kelengkapan data akademik ${completion}%`}
>
  <span className="completion-ring-value">
    {completion}<small>%</small>
  </span>
</div>

      </section>

      {completion < 100 && (
        <div className="academic-alert">
          <Icon name="info" size={18} />
          <span>
            <strong>Data belum lengkap</strong>
            Isi semua nilai semester yang wajib agar analisis
            dapat dijalankan.
          </span>
        </div>
      )}

      <section className="card table-card">

<div className="academic-section-header">
  <CardHead
    title="Nilai Mata Pelajaran"
    subtitle={
      isEditing
        ? "Edit nilai rapor skala 0–100, lalu simpan perubahan."
        : "Data nilai rapor semester 1 sampai 5."
    }
  />

  <div className="academic-edit-actions">
    {isEditing ? (
      <>
        <button
          type="button"
          className="academic-action-btn outline"
          onClick={cancelEditing}
        >
          Batal
        </button>

        <button
          type="button"
          className="academic-action-btn primary"
          onClick={saveChanges}
        >
          Simpan Perubahan
        </button>
      </>
    ) : (
      <button
        type="button"
        className="academic-action-btn primary"
        onClick={startEditing}
      >
        Edit Data
      </button>
    )}
  </div>
</div>

        <div className="table-scroll">
          <table className="grade-table">
            <thead>
              <tr>
                <th>Mata Pelajaran</th>

                {[1, 2, 3, 4, 5].map((semester) => (
                  <th key={semester}>
                    Semester {semester}
                  </th>
                ))}

                <th>Rata-rata</th>
              </tr>
            </thead>

            <tbody>
              {subjects.map((subject, subjectIndex) => {
                const subjectGrades =
                  displayedGrades[subjectIndex] ?? [];

                const subjectComplete =
                  subjectGrades.length === 5 &&
                  subjectGrades.every(Number.isFinite);

                const average = subjectComplete
                  ? (
                      subjectGrades.reduce(
                        (total, grade) => total + grade,
                        0
                      ) / 5
                    ).toFixed(1)
                  : "—";

                return (
                  <tr key={subject}>
                    <td>
                      <span
                        className={`subject-dot s${subjectIndex}`}
                      />
                      {subject}
                    </td>

                    {[0, 1, 2, 3, 4].map((semesterIndex) => {
                      const grade = subjectGrades[semesterIndex];
                      const filled = Number.isFinite(grade);

                      return (
                        <td key={semesterIndex}>
                          {isEditing ? (
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="1"
                              value={filled ? grade : ""}
                              className={filled ? "filled" : "empty"}
                              onChange={(event) =>
                                updateGrade(
                                  subjectIndex,
                                  semesterIndex,
                                  event.target.value
                                )
                              }
                              aria-label={`${subject} Semester ${
                                semesterIndex + 1
                              }`}
                            />
                          ) : (
                            <span className="academic-grade-value">
                              {filled ? grade : "—"}
                            </span>
                          )}
                        </td>
                      );
                    })}

                    <td>
                      <strong>{average}</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {isEditing && (
          <p className="academic-edit-note">
            Perubahan nilai belum diterapkan sampai kamu
            menekan Simpan Perubahan.
          </p>
        )}
      </section>

      <section className="card extracurricular-card">

<div className="academic-section-header">
  <CardHead
    title="Ekstrakurikuler & Prestasi"
    subtitle="Kegiatan, organisasi, dan lomba yang pernah diikuti"
  />

{isEditing && !showActivityForm && (
  <button
    type="button"
    className="academic-action-btn primary"
    onClick={startAddingActivity}
  >
    <span className="academic-plus-icon" aria-hidden="true">
      +
    </span>
    Tambah Kegiatan
  </button>
)}
</div>

        <div className="academic-activity-summary">
          {displayedActivities.length > 0 ? (
            displayedActivities.map((activity) => (
              <div
                className="academic-activity-item"
                key={activity.id}
              >
                <div className="academic-activity-info">
                  <span>{activity.category}</span>
                  <strong>{activity.name}</strong>

                  <small>
                    {[activity.role, activity.period]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>

                  {activity.description && (
                    <p>{activity.description}</p>
                  )}
                </div>

                {isEditing && (
                  <div className="academic-activity-actions">
                    <button
                      type="button"
                      onClick={() => startEditingActivity(activity)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete"
                      onClick={() => deleteActivity(activity.id)}
                    >
                      Hapus
                    </button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="academic-empty-activities">
              Belum ada kegiatan yang ditambahkan.
            </p>
          )}

          {isEditing && showActivityForm && (
            <div className="academic-activity-form">
              <strong>
                {editingActivityId !== null
                  ? "Edit Kegiatan"
                  : "Tambah Kegiatan"}
              </strong>

              <div className="academic-form-grid">
                <label>
                  Nama Kegiatan
                  <input
                    type="text"
                    value={activityForm.name}
                    placeholder="Contoh: Olimpiade Matematika"
                    onChange={(event) =>
                      setActivityForm((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                  />
                </label>

                <label>
                  Jenis Kegiatan
                  <select
                    value={activityForm.category}
                    onChange={(event) =>
                      setActivityForm((previous) => ({
                        ...previous,
                        category: event.target.value,
                      }))
                    }
                  >
                    {![
                      "Ekstrakurikuler",
                      "Organisasi",
                      "Lomba",
                      "Prestasi",
                      "Lainnya",
                    ].includes(activityForm.category) && (
                      <option value={activityForm.category}>
                        {activityForm.category}
                      </option>
                    )}

                    <option value="Ekstrakurikuler">
                      Ekstrakurikuler
                    </option>
                    <option value="Organisasi">
                      Organisasi
                    </option>
                    <option value="Lomba">Lomba</option>
                    <option value="Prestasi">Prestasi</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </label>

                <label>
                  Peran / Pencapaian
                  <input
                    type="text"
                    value={activityForm.role}
                    placeholder="Contoh: Juara 2 / Anggota"
                    onChange={(event) =>
                      setActivityForm((previous) => ({
                        ...previous,
                        role: event.target.value,
                      }))
                    }
                  />
                </label>

                <label>
                  Periode
                  <input
                    type="text"
                    value={activityForm.period}
                    placeholder="Contoh: 2025"
                    onChange={(event) =>
                      setActivityForm((previous) => ({
                        ...previous,
                        period: event.target.value,
                      }))
                    }
                  />
                </label>

                <label className="academic-form-full">
                  Deskripsi
                  <textarea
                    value={activityForm.description}
                    rows={3}
                    placeholder="Ceritakan kegiatan atau prestasi yang diperoleh"
                    onChange={(event) =>
                      setActivityForm((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>

              <div className="academic-form-actions">
                <button
                  type="button"
                  className="btn secondary"
                  onClick={cancelActivityForm}
                >
                  Batal
                </button>

                <button
                  type="button"
                  className="btn primary"
                  onClick={applyActivityForm}
                >
                  {editingActivityId !== null
                    ? "Terapkan Edit"
                    : "Tambahkan"}
                </button>
              </div>
            </div>
          )}

          {isEditing && (
            <p className="academic-edit-note">
              Perubahan kegiatan juga baru diterapkan saat
              Simpan Perubahan ditekan.
            </p>
          )}
        </div>
      </section>

      {validation && (
        <div className="validation-message" role="alert">
          <Icon name="info" size={17} />
          {validation}
        </div>
      )}

      <div className="page-actions">
        {!isEditing && (
          <button
            type="button"
            className="btn primary"
            onClick={analyze}
          >
            Analisis Data
            <Icon name="arrow" size={18} />
          </button>
        )}
      </div>
    
{saved && !isEditing && (
  <div
    className="academic-toast"
    role="status"
    aria-live="polite"
  >
    <div className="academic-toast-icon">
      <Icon name="check" size={19} />
    </div>

    <div className="academic-toast-content">
      <strong>Perubahan berhasil disimpan</strong>
      <span>Data akademik dan kegiatan telah diperbarui.</span>
    </div>

    <button
      type="button"
      className="academic-toast-close"
      onClick={() => setSaved(false)}
      aria-label="Tutup notifikasi"
    >
      ×
    </button>
  </div>
)}
    </>
  );
}