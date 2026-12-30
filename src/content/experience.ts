export interface ExperienceEntry {
  role: string;
  org: string;
  location?: string;
  /** e.g. "2024" or "Jan 2024" */
  start: string;
  /** Omit, or set to "Present", if ongoing. */
  end?: string;
  summary: string;
}

export interface EducationEntry {
  school: string;
  credential: string;
  location?: string;
  start: string;
  end?: string;
}

export const experience: ExperienceEntry[] = [
  {
    role: "Associate Software Developer (Founding Engineer, ShopThumb.com)",
    org: "Torrins Anthem Private Limited",
    location: "Gurugram, Haryana",
    start: "Aug 2025",
    end: "Present",
    summary:
      "Founding engineer of ShopThumb, a shopping platform for product search, price comparison, and an outfit builder, owning features across the Next.js frontend, backend APIs, UI/UX, SEO, and DevOps. Built an LLM-based product-matching system with Gemini structured JSON outputs, via a Python microservice, to cluster listings across stores and decide whether they're the same product. Implemented embedding-based FAQ retrieval using Gemini embeddings and cosine similarity. Building a drag-and-drop outfit builder and a Chrome extension. Deploys and runs the stack on AWS EC2 (Apache, MySQL, a Python service) behind Cloudflare, with Playwright end-to-end tests.",
  },
  {
    role: "Associate MERN Stack Developer",
    org: "ERPDaddy Software Solutions",
    location: "Agra, Uttar Pradesh",
    start: "Jul 2024",
    end: "Apr 2025",
    summary:
      "Core developer on UniqGrow, a B2B sales product built from scratch and sold to 8\u201310 customers. Designed secure REST APIs with Node.js and Express.js, and built MERN apps with React, MongoDB, and Strapi, integrating Facebook, Instagram, and Google Sheets APIs.",
  },
];

export const education: EducationEntry[] = [
  {
    school: "FET Agra College",
    credential: "B.Tech in Computer Science and Engineering (GPA 7.7/10)",
    location: "Agra, Uttar Pradesh",
    start: "Sep 2021",
    end: "Jun 2025",
  },
  {
    school: "DS Bal Mandir Sr. Sec. School",
    credential: "Senior Secondary Education (91.6%)",
    location: "Aligarh, Uttar Pradesh",
    start: "2018",
    end: "2021",
  },
];
