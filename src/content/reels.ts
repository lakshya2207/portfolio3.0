export interface ReelEntry {
  title: string;
  url: string;
}

// TODO_OWNER: add your real YouTube/Instagram reel links here, e.g.
// { title: "Studio jam", url: "https://www.instagram.com/reel/..." }
// The app shows a thumbnail grid and loads each embed only after a click
// (SRS 7.10); it's an empty, honest state until real links are added —
// nothing here is invented.
export const reels: ReelEntry[] = [];
