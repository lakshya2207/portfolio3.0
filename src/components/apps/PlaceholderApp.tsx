export function PlaceholderApp({ title }: { title: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-[var(--os-fg-muted)]">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs">Coming soon.</p>
    </div>
  );
}
