"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Editor, { loader } from "@monaco-editor/react";
import { profile } from "@/content/profile";
import { featuredRepos, type FeaturedRepo } from "@/content/repos";
import {
  fetchRepoFile,
  fetchRepoTree,
  findDefaultFile,
  languageForPath,
  parseGithubUrl,
  type GithubNode,
} from "@/lib/github";

type MonacoState = "checking" | "available" | "unavailable";

// @monaco-editor/react loads the real Monaco bundle from a CDN at runtime
// (not bundled into this app), so it's subject to the same "third-party
// embed can be down" reality as the Code app's old github1s iframe. We
// probe loader.init() once and fall back to a plain <pre> of the real
// fetched source if it rejects, instead of showing a broken editor.
function useMonacoAvailability(): MonacoState {
  const [state, setState] = useState<MonacoState>("checking");
  useEffect(() => {
    let cancelled = false;
    loader
      .init()
      .then(() => {
        if (!cancelled) setState("available");
      })
      .catch(() => {
        if (!cancelled) setState("unavailable");
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}

function useIsDarkMode(): boolean {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setIsDark(root.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

function TreeView({
  nodes,
  depth,
  expanded,
  onToggle,
  selectedPath,
  onSelect,
}: {
  nodes: GithubNode[];
  depth: number;
  expanded: Set<string>;
  onToggle: (path: string) => void;
  selectedPath: string | null;
  onSelect: (path: string) => void;
}) {
  return (
    <ul
      className={
        depth === 0 ? "" : "ml-2 border-l border-[var(--os-border)] pl-2"
      }
    >
      {nodes.map((node) => (
        <li key={node.path}>
          {node.type === "dir" ? (
            <>
              <button
                type="button"
                onClick={() => onToggle(node.path)}
                className="flex w-full items-center gap-1 rounded px-1 py-0.5 text-left text-xs text-[var(--os-fg)] hover:bg-[var(--os-surface-2)]"
              >
                <span className="w-3 shrink-0 text-[var(--os-fg-muted)]">
                  {expanded.has(node.path) ? "▾" : "▸"}
                </span>
                <span className="truncate">{node.name}/</span>
              </button>
              {expanded.has(node.path) && (
                <TreeView
                  nodes={node.children}
                  depth={depth + 1}
                  expanded={expanded}
                  onToggle={onToggle}
                  selectedPath={selectedPath}
                  onSelect={onSelect}
                />
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(node.path)}
              className={`block w-full truncate rounded px-1 py-0.5 text-left text-xs ${
                selectedPath === node.path
                  ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                  : "text-[var(--os-fg-muted)] hover:bg-[var(--os-surface-2)]"
              }`}
            >
              {node.name}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function RepoExplorer({ repo }: { repo: FeaturedRepo }) {
  const repoRef = useMemo(() => parseGithubUrl(repo.url), [repo.url]);
  const [tree, setTree] = useState<GithubNode[] | null>(null);
  const [treeError, setTreeError] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentError, setContentError] = useState(false);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const monacoState = useMonacoAvailability();
  const isDark = useIsDarkMode();

  // repo never changes under a mounted RepoExplorer — CodeApp remounts a
  // fresh one (via `key={repo.url}`) when the tab switches, so this effect
  // only ever needs to run once per mount and state starts from useState's
  // own initial values rather than being reset here.
  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!repoRef) throw new Error("Invalid repo URL");
      const nodes = await fetchRepoTree(repoRef.owner, repoRef.repo, repo.branch);
      if (cancelled) return;
      setTree(nodes);
      setExpanded(
        new Set(nodes.filter((n) => n.type === "dir").map((n) => n.path)),
      );
      const defaultFile = findDefaultFile(nodes);
      if (defaultFile) setSelectedPath(defaultFile);
    }
    run().catch(() => {
      if (!cancelled) setTreeError(true);
    });
    return () => {
      cancelled = true;
    };
  }, [repoRef, repo.branch]);

  useEffect(() => {
    if (!selectedPath || !repoRef) return;
    const path = selectedPath;
    const ref = repoRef;
    let cancelled = false;
    async function run() {
      const cached = cacheRef.current.get(path);
      if (cached !== undefined) {
        setContent(cached);
        setContentError(false);
        return;
      }
      setContentLoading(true);
      setContentError(false);
      try {
        const text = await fetchRepoFile(ref.owner, ref.repo, repo.branch, path);
        if (cancelled) return;
        cacheRef.current.set(path, text);
        setContent(text);
      } catch {
        if (!cancelled) setContentError(true);
      } finally {
        if (!cancelled) setContentLoading(false);
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [selectedPath, repoRef, repo.branch]);

  function toggle(path: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  const blobUrl = selectedPath
    ? `${repo.url.replace(/\/$/, "")}/blob/${repo.branch}/${selectedPath}`
    : repo.url;

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex items-start justify-between gap-2 text-xs">
        <div className="min-w-0">
          <p className="font-medium text-[var(--os-fg)]">{repo.name}</p>
          <p className="truncate text-[var(--os-fg-muted)]">
            {selectedPath ?? repo.description}
          </p>
        </div>
        <a
          href={blobUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 underline text-[var(--os-fg-muted)]"
        >
          View on GitHub ↗
        </a>
      </div>

      <div className="flex min-h-0 flex-1 gap-2">
        <div className="w-44 shrink-0 overflow-y-auto rounded-md border border-[var(--os-border)] bg-[var(--os-surface-2)] p-1">
          {treeError && (
            <p className="p-2 text-xs text-[var(--os-fg-muted)]">
              Couldn&apos;t load the file list — GitHub may be rate-limiting
              or unreachable right now.
            </p>
          )}
          {!treeError && !tree && (
            <p className="p-2 text-xs text-[var(--os-fg-muted)]">
              Loading files…
            </p>
          )}
          {tree && (
            <TreeView
              nodes={tree}
              depth={0}
              expanded={expanded}
              onToggle={toggle}
              selectedPath={selectedPath}
              onSelect={setSelectedPath}
            />
          )}
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-md border border-[var(--os-border)]">
          {contentError && (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-xs text-[var(--os-fg-muted)]">
              <p>Couldn&apos;t load this file from GitHub.</p>
              <a
                href={blobUrl}
                target="_blank"
                rel="noreferrer"
                className="underline text-[var(--os-fg)]"
              >
                Open it on GitHub ↗
              </a>
            </div>
          )}
          {!contentError && contentLoading && (
            <div className="flex h-full items-center justify-center text-xs text-[var(--os-fg-muted)]">
              Loading file…
            </div>
          )}
          {!contentError && !contentLoading && content !== null && selectedPath && (
            monacoState === "unavailable" ? (
              <pre className="h-full overflow-auto bg-white p-3 text-xs text-black">
                <code>{content}</code>
              </pre>
            ) : (
              <Editor
                path={selectedPath}
                language={languageForPath(selectedPath)}
                value={content}
                theme={isDark ? "vs-dark" : "light"}
                loading={
                  <div className="flex h-full items-center justify-center text-xs text-[var(--os-fg-muted)]">
                    Loading editor…
                  </div>
                }
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                }}
              />
            )
          )}
          {!contentError && !contentLoading && content === null && (
            <div className="flex h-full items-center justify-center p-4 text-center text-xs text-[var(--os-fg-muted)]">
              Pick a file on the left to view it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CodeApp() {
  const [selected, setSelected] = useState(0);

  if (featuredRepos.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-[var(--os-fg-muted)]">
        <p>No repos are featured here yet.</p>
        {profile.socials.github && (
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noreferrer"
            className="underline text-[var(--os-fg)]"
          >
            See my GitHub ↗
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      {featuredRepos.length > 1 && (
        <div
          className="flex gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Repos"
        >
          {featuredRepos.map((repo, i) => (
            <button
              key={repo.url}
              type="button"
              role="tab"
              aria-selected={selected === i}
              onClick={() => setSelected(i)}
              className={`shrink-0 rounded-md px-2 py-1 text-xs ${
                selected === i
                  ? "bg-[var(--os-accent)] text-[var(--os-accent-fg)]"
                  : "bg-[var(--os-surface-2)] text-[var(--os-fg)]"
              }`}
            >
              {repo.name}
            </button>
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1">
        <RepoExplorer key={featuredRepos[selected].url} repo={featuredRepos[selected]} />
      </div>
    </div>
  );
}
