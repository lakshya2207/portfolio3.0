import { useSettingsStore } from "@/lib/os/settings-store";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold tracking-wide text-[var(--os-fg-muted)] uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function SettingsApp() {
  const {
    theme,
    colorScheme,
    sound,
    reducedMotion,
    setTheme,
    setColorScheme,
    setSound,
    setReducedMotion,
  } = useSettingsStore();

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-6 text-sm">
      <Section title="Theme">
        <p className="text-xs text-[var(--os-fg-muted)]">
          Panes is a bottom taskbar; Orchard is a top bar and dock. Chrome
          only — your apps and their behaviour stay the same either way.
        </p>
        <div className="flex gap-2">
          {(["panes", "orchard"] as const).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setTheme(name)}
              aria-pressed={theme === name}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                theme === name
                  ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                  : "bg-[var(--os-surface-2)] text-[var(--os-fg-muted)]"
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Colour scheme">
        <div className="flex gap-2">
          {(["light", "dark", "system"] as const).map((scheme) => (
            <button
              key={scheme}
              type="button"
              onClick={() => setColorScheme(scheme)}
              aria-pressed={colorScheme === scheme}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                colorScheme === scheme
                  ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                  : "bg-[var(--os-surface-2)] text-[var(--os-fg-muted)]"
              }`}
            >
              {scheme}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Sound">
        <label className="flex items-center gap-2 text-xs text-[var(--os-fg-muted)]">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => setSound(e.target.checked)}
          />
          Enable sound effects (off by default)
        </label>
      </Section>

      <Section title="Motion">
        <div className="flex gap-2">
          {(["system", "on", "off"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setReducedMotion(value)}
              aria-pressed={reducedMotion === value}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                reducedMotion === value
                  ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                  : "bg-[var(--os-surface-2)] text-[var(--os-fg-muted)]"
              }`}
            >
              {value === "on" ? "reduce" : value}
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}
