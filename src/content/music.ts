export interface MusicContent {
  /** A regular open.spotify.com link; the Music app derives its embed URL from this. */
  playlistUrl: string;
}

// Supplied by the owner.
export const music: MusicContent = {
  playlistUrl: "https://open.spotify.com/playlist/5Hh9PAjXF97kPnc36ztiWv",
};
