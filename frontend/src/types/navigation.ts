export type Role = "student" | "counselor";

export type StudentPage =
    | "dashboard"
    | "profile"
    | "academic"
    | "major"
    | "university"
    | "career"
    | "skills";

export type CounselorPage =
    | "counselor-dashboard"
    | "monitoring"
    | "student-detail"
    | "edit-academic";

export type AppPage = StudentPage | CounselorPage;