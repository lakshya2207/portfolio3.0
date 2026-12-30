export type ProjectCategory = "main" | "practice" | "experiments";

export interface Project {
  /** URL slug: /projects/<slug> */
  slug: string;
  name: string;
  category: ProjectCategory;
  /** One line shown on the card. */
  oneLiner: string;
  /** Path under /public, e.g. "/projects/foo/cover.png". */
  cover: string;
  tech: string[];
  /** Omit if there's no live demo — the Demo button hides itself. */
  demoUrl?: string;
  /** Omit if the source isn't public — the Source button hides itself. */
  sourceUrl?: string;
  /** Detail page content. */
  problem: string;
  whatIBuilt: string;
  stack: string[];
  hardThing: string;
  /** Paths under /public. */
  screenshots: string[];
}

// TODO_OWNER: replace with real projects (3-6 recommended, SRS section 17).
// `demoUrl`/`sourceUrl` are optional on purpose: leave either out and its
// button disappears instead of linking nowhere.
export const projects: Project[] = [
  {
    slug: "todo-owner-project",
    name: "TODO_OWNER",
    category: "main",
    oneLiner: "TODO_OWNER",
    cover: "/projects/todo-owner-project/cover.png",
    tech: ["TODO_OWNER"],
    problem: "TODO_OWNER",
    whatIBuilt: "TODO_OWNER",
    stack: ["TODO_OWNER"],
    hardThing: "TODO_OWNER",
    screenshots: [],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getProjectsByCategory(category: ProjectCategory): Project[] {
  return projects.filter((p) => p.category === category);
}
