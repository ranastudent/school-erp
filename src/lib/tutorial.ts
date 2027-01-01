import type { Lang } from "@/lib/i18n";

// The tour video exists twice, with the site, captions and voice-over in Bangla or in English.
// Segment start times (seconds) of each version, so a switch resumes at the same point of the tour.
// Update these when the videos are re-recorded.
const SEGMENTS: Record<Lang, number[]> = {
  bn: [0.8, 6.76, 12.88, 20.64, 25.68, 39.68, 48.72, 54.64, 70.8, 79.52, 82.6, 90.04, 99.76],
  en: [0.8, 6.76, 12.88, 20.6, 25.64, 40.08, 49.08, 55.08, 71.96, 80.56, 83.6, 91.04, 101.24],
};

export const tutorialSrc = (l: Lang) => `/videos/tutorial-${l}.mp4`;
export const tutorialPoster = (l: Lang) => `/videos/tutorial-${l}-poster.jpg`;

/** Map a time in one version onto the same moment of the other. */
export function mapTime(t: number, from: Lang, to: Lang) {
  const a = SEGMENTS[from];
  const b = SEGMENTS[to];
  let i = a.length - 1;
  while (i > 0 && t < a[i]) i--;
  return Math.max(0, b[i] + (t - a[i]));
}
