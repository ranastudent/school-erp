import type { Lang } from "@/lib/i18n";

// The tour video exists twice, with the site, captions and voice-over in Bangla or in English.
// Segment start times (seconds) of each version, so a switch resumes at the same point of the tour.
// Update these when the videos are re-recorded.
const SEGMENTS: Record<Lang, number[]> = {
  bn: [0.35, 9.41, 19.47, 27.98, 36, 45.29, 55.06, 64.8, 77.2, 87.39, 95.94, 104.82, 114.91, 123.36, 133.29, 143.77, 155.82, 168.92, 183.74, 193.68],
  en: [0.35, 9.46, 21.71, 30.24, 37.15, 45, 56.11, 65.36, 76.03, 85, 93.29, 100.81, 109.86, 117.71, 136.23, 145.97, 157.92, 171.67, 187.52, 197.06],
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
