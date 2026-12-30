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

// Supplied by the owner. Deliberately no phone number here — SRS section
// 7.12: "Do not publish a phone number unless the owner asks." It already
// appears on the resume PDF itself (the owner's own document, as supplied),
// which is a separate decision from adding it to this site's own content.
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
  socials: {
    github: "https://github.com/lakshya2207",
    linkedin: "https://www.linkedin.com/in/lakshya2207/",
    instagram: "https://www.instagram.com/lakshya.feel",
  },
};
