/**
 * Minimal client for browsing a public GitHub repo's file tree and reading
 * file contents, using GitHub's unauthenticated REST API and
 * raw.githubusercontent.com. Both endpoints send `Access-Control-Allow-Origin: *`
 * for public repos, so this runs entirely in the visitor's browser — no
 * server, no token, no secret to hold (verified by reading the response
 * headers directly, not assumed).
 */

export interface GithubFileNode {
  type: "file";
  name: string;
  path: string;
}

export interface GithubDirNode {
  type: "dir";
  name: string;
  path: string;
  children: GithubNode[];
}

export type GithubNode = GithubFileNode | GithubDirNode;

export function parseGithubUrl(
  url: string,
): { owner: string; repo: string } | null {
  const match = /^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(
    url,
  );
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
}

// Binary/asset extensions are skipped: Monaco can only usefully show text,
// and these would just render as garbage. SVG is kept (it's XML, real text).
const BINARY_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "ico",
  "webp",
  "woff",
  "woff2",
  "ttf",
  "eot",
  "otf",
  "mp4",
  "mp3",
  "pdf",
  "zip",
]);

// pnpm-lock.yaml is real text but thousands of lines of generated noise,
// not something a visitor browsing the code cares to open.
const SKIP_PATHS = new Set(["pnpm-lock.yaml"]);

function isBrowsable(path: string): boolean {
  if (SKIP_PATHS.has(path)) return false;
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return !BINARY_EXTENSIONS.has(ext);
}

const EXT_LANGUAGE: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  json: "json",
  jsonc: "jsonc",
  css: "css",
  scss: "scss",
  html: "html",
  md: "markdown",
  mdx: "markdown",
  yml: "yaml",
  yaml: "yaml",
  sh: "shell",
  toml: "toml",
  py: "python",
  sql: "sql",
  graphql: "graphql",
  svg: "xml",
  xml: "xml",
};

export function languageForPath(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return EXT_LANGUAGE[ext] ?? "plaintext";
}

function sortTree(nodes: GithubNode[]): GithubNode[] {
  const dirs: GithubDirNode[] = [];
  const files: GithubFileNode[] = [];
  for (const node of nodes) {
    if (node.type === "dir") dirs.push(node);
    else files.push(node);
  }
  for (const dir of dirs) dir.children = sortTree(dir.children);
  dirs.sort((a, b) => a.name.localeCompare(b.name));
  files.sort((a, b) => a.name.localeCompare(b.name));
  return [...dirs, ...files];
}

function buildTree(paths: string[]): GithubNode[] {
  const root: GithubDirNode = { type: "dir", name: "", path: "", children: [] };
  for (const fullPath of paths) {
    const parts = fullPath.split("/");
    let cursor = root;
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join("/");
      const isLeaf = i === parts.length - 1;
      if (isLeaf) {
        cursor.children.push({ type: "file", name, path });
        return;
      }
      let dir = cursor.children.find(
        (c): c is GithubDirNode => c.type === "dir" && c.name === name,
      );
      if (!dir) {
        dir = { type: "dir", name, path, children: [] };
        cursor.children.push(dir);
      }
      cursor = dir;
    });
  }
  return sortTree(root.children);
}

interface GithubTreeEntry {
  path: string;
  type: string;
}

export async function fetchRepoTree(
  owner: string,
  repo: string,
  branch: string,
): Promise<GithubNode[]> {
  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
    { headers: { Accept: "application/vnd.github+json" } },
  );
  if (!res.ok) {
    throw new Error(`GitHub tree request failed (${res.status})`);
  }
  const data = (await res.json()) as { tree: GithubTreeEntry[] };
  const paths = data.tree
    .filter((entry) => entry.type === "blob" && isBrowsable(entry.path))
    .map((entry) => entry.path);
  return buildTree(paths);
}

export async function fetchRepoFile(
  owner: string,
  repo: string,
  branch: string,
  path: string,
): Promise<string> {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const res = await fetch(
    `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${encodedPath}`,
  );
  if (!res.ok) {
    throw new Error(`GitHub file request failed (${res.status})`);
  }
  return res.text();
}

/** First README at the repo root, else the first file found depth-first. */
export function findDefaultFile(nodes: GithubNode[]): string | null {
  const readme = nodes.find(
    (n) => n.type === "file" && n.name.toLowerCase() === "readme.md",
  );
  if (readme) return readme.path;

  for (const node of nodes) {
    if (node.type === "file") return node.path;
  }
  for (const node of nodes) {
    if (node.type === "dir") {
      const found = findDefaultFile(node.children);
      if (found) return found;
    }
  }
  return null;
}
