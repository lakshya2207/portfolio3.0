import { projects, type ProjectCategory } from "@/content/projects";

const CATEGORIES: { key: ProjectCategory; label: string }[] = [
  { key: "main", label: "Main" },
  { key: "practice", label: "Practice" },
  { key: "experiments", label: "Experiments" },
];

export default function ProjectsApp() {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-6 text-sm">
      {CATEGORIES.map(({ key, label }) => {
        const inCategory = projects.filter((p) => p.category === key);
        if (inCategory.length === 0) return null;
        return (
          <section key={key} className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
              {label}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {inCategory.map((project) => (
                <div
                  key={project.slug}
                  className="flex w-full max-w-[480px] flex-col gap-2 rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] p-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- small
                      local asset; next/image's optimizer needs sharp, unavailable
                      in this Cloudflare Workers build. */}
                  <img
                    src={project.cover}
                    alt=""
                    className="aspect-video w-full rounded-md bg-[var(--os-surface-2)] object-cover"
                  />
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-[var(--os-fg)]">
                        {project.name}
                      </p>
                      <span className="shrink-0 text-[11px] text-[var(--os-fg-muted)]">
                        {project.builtAt}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--os-fg-muted)]">
                      {project.oneLiner}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-[var(--os-surface-2)] px-2 py-0.5 text-[11px] text-[var(--os-fg-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <a
                      href={`/projects/${project.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-md bg-[var(--os-surface-2)] px-2.5 py-1 font-medium text-[var(--os-fg)] hover:bg-[var(--os-accent)] hover:text-[var(--os-accent-fg)]"
                    >
                      Details
                    </a>
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md bg-[var(--os-surface-2)] px-2.5 py-1 font-medium text-[var(--os-fg)] hover:bg-[var(--os-accent)] hover:text-[var(--os-accent-fg)]"
                      >
                        Demo
                      </a>
                    )}
                    {project.sourceUrl && (
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md bg-[var(--os-surface-2)] px-2.5 py-1 font-medium text-[var(--os-fg)] hover:bg-[var(--os-accent)] hover:text-[var(--os-accent-fg)]"
                      >
                        Source
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
