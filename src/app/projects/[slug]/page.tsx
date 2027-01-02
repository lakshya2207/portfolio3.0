import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects, getProject } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} — Projects`,
    description: project.oneLiner,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8 text-[var(--os-fg)]">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          <span className="shrink-0 text-xs text-[var(--os-fg-muted)]">
            {project.builtAt}
          </span>
        </div>
        <p className="text-sm text-[var(--os-fg-muted)]">{project.oneLiner}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {project.tech.map((tech) => (
          <span
            key={tech}
            className="rounded-full bg-[var(--os-surface-2)] px-2.5 py-1 text-xs text-[var(--os-fg-muted)]"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-2 font-medium hover:bg-[var(--os-surface-2)]"
          >
            Demo
          </a>
        )}
        {project.sourceUrl && (
          <a
            href={project.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-[var(--os-border)] bg-[var(--os-surface)] px-4 py-2 font-medium hover:bg-[var(--os-surface-2)]"
          >
            Source
          </a>
        )}
      </div>

      <section>
        <h2 className="mb-1 text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
          The problem
        </h2>
        <p className="text-sm">{project.problem}</p>
      </section>

      <section>
        <h2 className="mb-1 text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
          What I built
        </h2>
        <p className="text-sm">{project.whatIBuilt}</p>
      </section>

      <section>
        <h2 className="mb-1 text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
          Stack
        </h2>
        <p className="text-sm">{project.stack.join(", ")}</p>
      </section>

      <section>
        <h2 className="mb-1 text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
          One hard thing I solved
        </h2>
        <p className="text-sm">{project.hardThing}</p>
      </section>

      {project.screenshots.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
            Screenshots
          </h2>
          {project.screenshots.map((src) => (
            <div
              key={src}
              className="aspect-video w-full overflow-hidden rounded-lg border border-[var(--os-border)] bg-[var(--os-surface-2)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small local asset; next/image's optimizer needs sharp, unavailable in this Cloudflare Workers build. */}
              <img
                src={src}
                alt={`${project.name} screenshot`}
                className="h-full w-full object-contain"
              />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
