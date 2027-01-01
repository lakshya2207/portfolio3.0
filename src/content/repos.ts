export interface FeaturedRepo {
  name: string;
  description: string;
  /** Public GitHub repo URL, e.g. "https://github.com/owner/repo". */
  url: string;
  /** Default branch to browse, e.g. "main" or "master". */
  branch: string;
}

// The old portfolio's repos (AGENTS.md: reference only, not to be copied
// from) are deliberately not listed here — that backend has a documented,
// still-relevant security issue (SRS section 2.1: hardcoded session secret,
// plaintext admin passwords, an exposed Cloudinary key) that makes it
// actively wrong to link to. This repo is the one this site itself is built
// from. Add more once chosen.
export const featuredRepos: FeaturedRepo[] = [
  {
    name: "portfolio3.0",
    description: "This site itself — the OS-styled portfolio you're using right now.",
    url: "https://github.com/lakshya2207/portfolio3.0",
    branch: "master",
  },
];
