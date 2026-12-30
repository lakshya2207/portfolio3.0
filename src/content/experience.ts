export interface ExperienceEntry {
  role: string;
  org: string;
  /** e.g. "2024" or "Jan 2024" */
  start: string;
  /** Omit, or set to "Present", if ongoing. */
  end?: string;
  summary: string;
}

export interface EducationEntry {
  school: string;
  credential: string;
  start: string;
  end?: string;
}

// TODO_OWNER: replace with real work history.
export const experience: ExperienceEntry[] = [
  {
    role: "TODO_OWNER",
    org: "TODO_OWNER",
    start: "TODO_OWNER",
    end: "TODO_OWNER",
    summary: "TODO_OWNER",
  },
];

// TODO_OWNER: replace with real education history.
export const education: EducationEntry[] = [
  {
    school: "TODO_OWNER",
    credential: "TODO_OWNER",
    start: "TODO_OWNER",
    end: "TODO_OWNER",
  },
];
