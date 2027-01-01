import { describe, expect, it } from "vitest";
import {
  findDefaultFile,
  languageForPath,
  parseGithubUrl,
  type GithubNode,
} from "@/lib/github";

describe("parseGithubUrl", () => {
  it("parses a plain repo URL", () => {
    expect(parseGithubUrl("https://github.com/lakshya2207/portfolio3.0")).toEqual({
      owner: "lakshya2207",
      repo: "portfolio3.0",
    });
  });

  it("strips a trailing slash", () => {
    expect(parseGithubUrl("https://github.com/owner/repo/")).toEqual({
      owner: "owner",
      repo: "repo",
    });
  });

  it("strips a .git suffix", () => {
    expect(parseGithubUrl("https://github.com/owner/repo.git")).toEqual({
      owner: "owner",
      repo: "repo",
    });
  });

  it("rejects a non-GitHub URL", () => {
    expect(parseGithubUrl("https://gitlab.com/owner/repo")).toBeNull();
  });

  it("rejects a URL with no repo segment", () => {
    expect(parseGithubUrl("https://github.com/owner")).toBeNull();
  });
});

describe("languageForPath", () => {
  it("maps known extensions to Monaco language ids", () => {
    expect(languageForPath("src/app/page.tsx")).toBe("typescript");
    expect(languageForPath("README.md")).toBe("markdown");
    expect(languageForPath("package.json")).toBe("json");
  });

  it("falls back to plaintext for unknown extensions", () => {
    expect(languageForPath("LICENSE")).toBe("plaintext");
    expect(languageForPath("script.unknownext")).toBe("plaintext");
  });
});

describe("findDefaultFile", () => {
  it("prefers a root README over any other file", () => {
    const nodes: GithubNode[] = [
      { type: "file", name: "README.md", path: "README.md" },
      { type: "file", name: "package.json", path: "package.json" },
    ];
    expect(findDefaultFile(nodes)).toBe("README.md");
  });

  it("falls back to the first top-level file when there's no README", () => {
    const nodes: GithubNode[] = [
      { type: "file", name: "package.json", path: "package.json" },
      { type: "file", name: "tsconfig.json", path: "tsconfig.json" },
    ];
    expect(findDefaultFile(nodes)).toBe("package.json");
  });

  it("falls back to the first file found inside a directory", () => {
    const nodes: GithubNode[] = [
      {
        type: "dir",
        name: "src",
        path: "src",
        children: [
          { type: "file", name: "index.ts", path: "src/index.ts" },
        ],
      },
    ];
    expect(findDefaultFile(nodes)).toBe("src/index.ts");
  });

  it("returns null for an empty tree", () => {
    expect(findDefaultFile([])).toBeNull();
  });
});
