export interface Profile {
  name: string;
  headline: string;
  targetRoles: string[];
  shortBio: string;
  /** Path under /public, e.g. "/profile-photo.jpg". */
  photo: string;
  email: string;
  socials: {
    github?: string;
    linkedin?: string;
    instagram?: string;
  };
}

// TODO_OWNER: replace every field below with real information. Nothing here
// is a fact about the owner — see AGENTS.md rule 4.
export const profile: Profile = {
  // Confirmed earlier by the owner (used on the lock screen already).
  name: "Lakshya Sharma",
  headline: "TODO_OWNER",
  targetRoles: ["TODO_OWNER"],
  shortBio: "TODO_OWNER",
  photo: "/images/owner-avatar.webp",
  email: "TODO_OWNER@example.com",
  socials: {
    github: "https://github.com/TODO_OWNER",
    linkedin: "https://linkedin.com/in/TODO_OWNER",
    instagram: "https://instagram.com/TODO_OWNER",
  },
};
