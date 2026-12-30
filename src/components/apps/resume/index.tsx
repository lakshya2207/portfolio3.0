export default function ResumeApp() {
  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <a
          href="/resume.pdf"
          download
          className="rounded-md bg-[var(--os-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--os-fg)] hover:bg-[var(--os-accent)] hover:text-[var(--os-accent-fg)]"
        >
          Download PDF
        </a>
        <a
          href="/resume"
          target="_blank"
          rel="noreferrer"
          className="rounded-md bg-[var(--os-surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--os-fg)] hover:bg-[var(--os-accent)] hover:text-[var(--os-accent-fg)]"
        >
          Open plain version
        </a>
      </div>
      <iframe
        src="/resume.pdf"
        title="Resume preview"
        className="min-h-0 flex-1 rounded-md border border-[var(--os-border)] bg-[var(--os-surface)]"
      />
    </div>
  );
}
