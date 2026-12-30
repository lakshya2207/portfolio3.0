export interface FeaturedRepo {
  name: string;
  description: string;
  /** Public GitHub repo URL, e.g. "https://github.com/owner/repo". */
  url: string;
}

// TODO_OWNER: SRS 7.5 calls these "public repos chosen by the owner" —
// deliberately left empty rather than guessing. The only repos this project
// otherwise references are the old portfolio's (AGENTS.md: reference only,
// not to be copied from), and that backend has a documented, still-relevant
// security issue (SRS section 2.1: hardcoded session secret, plaintext
// admin passwords, an exposed Cloudinary key) that makes it actively wrong
// to link to from here. Add the repos you want shown, once chosen.
export const featuredRepos: FeaturedRepo[] = [];
