export interface SkillGroup {
  category: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    category: "AI / LLM",
    items: [
      "Gemini API",
      "Structured outputs",
      "Prompt engineering",
      "Embeddings & cosine-similarity search",
      "LLM clustering",
    ],
  },
  {
    category: "Languages",
    items: ["JavaScript", "TypeScript", "Python", "C++"],
  },
  {
    category: "Frontend",
    items: [
      "React.js",
      "Next.js",
      "Tailwind CSS",
      "Material-UI",
      "HTML",
      "CSS",
      "Chrome Extensions",
    ],
  },
  {
    category: "Backend",
    items: [
      "Node.js",
      "Express.js",
      "REST APIs",
      "Socket.IO",
      "Python microservices",
    ],
  },
  {
    category: "Databases",
    items: ["MongoDB", "MySQL"],
  },
  {
    category: "DevOps & Tools",
    items: [
      "AWS EC2",
      "Cloudflare",
      "Apache",
      "Playwright",
      "Git",
      "Vercel",
      "Figma",
      "Jira",
      "Postman",
    ],
  },
];
