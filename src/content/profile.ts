export interface Profile {
  name: string;
  headline: string;
  targetRoles: string[];
  shortBio: string;
  /** Path under /public, e.g. "/profile-photo.jpg". */
  photo: string;
  email: string;
  /** E.164-ish display format. SRS section 7.12 gates this on the owner
   * explicitly asking (it already appeared on the resume PDF, which is a
   * separate decision from adding it to this site's own content) — asked
   * for on 2026-12-31. */
  phone?: string;
  socials: {
    github?: string;
    linkedin?: string;
    instagram?: string;
  };
}

export const profile: Profile = {
  name: "Lakshya Sharma",
  headline:
    "Full-Stack + AI Application Engineer | Next.js \u00b7 Node.js \u00b7 Python \u00b7 Gemini",
  targetRoles: [
    "AI Application Engineer",
    "LLM Application Developer",
    "Full-Stack Engineer (AI)",
    "Founding/Product Engineer",
  ],
  shortBio:
    "I'm a full-stack engineer with 2+ years of experience building products end to end. As a founding engineer at ShopThumb, I built LLM-powered product matching and embedding-based retrieval and run the stack on AWS. I'm also a creator who makes music and art, which is why I care how a product feels, not only whether it works. I learn fast and I'm looking for a team working on real AI and product problems.",
  photo: "/images/owner-avatar.webp",
  email: "lakshyasharma1928@gmail.com",
  phone: "+91 7906396246",
  socials: {
    github: "https://github.com/lakshya2207",
    linkedin: "https://www.linkedin.com/in/lakshya2207/",
    instagram: "https://www.instagram.com/lakshya.feel",
  },
};
