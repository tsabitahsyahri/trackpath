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
  | "counselor-profile"
  | "student-detail"
  | "program-detail"
  | "edit-academic";

export type AppPage = StudentPage | CounselorPage;
