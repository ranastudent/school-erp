import type { Lang } from "@/lib/i18n";

// The tour video exists twice, with the site, captions and voice-over in Bangla or in English.
// Segment start times (seconds) of each version, so a switch resumes at the same point of the tour.
// Update these when the videos are re-recorded.
const SEGMENTS: Record<Lang, number[]> = {
  bn: [0.35, 9.39, 19.46, 27.95, 35.97, 45.25, 55.02, 64.67, 77.06, 87.27, 95.6, 104.42, 114.53, 123.17, 133.1],
  en: [0.35, 9.41, 21.64, 30.13, 37.04, 44.88, 55.96, 65.21, 75.88, 84.85, 93.16, 100.62, 112.66, 121.4, 130.56],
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
