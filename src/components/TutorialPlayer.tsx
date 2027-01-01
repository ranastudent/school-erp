"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/prefs/I18nProvider";
import type { Lang } from "@/lib/i18n";
import { mapTime, tutorialPoster, tutorialSrc } from "@/lib/tutorial";

const NAMES: Record<Lang, string> = { bn: "বাংলা", en: "English" };

/** The tour video with a Bangla / English voice-over switch that keeps the place in the tour. */
export function TutorialPlayer({ initial }: { initial: Lang }) {
  const t = useT().tutorial;
  const [lang, setLang] = useState<Lang>(initial);
  const ref = useRef<HTMLVideoElement>(null);
  const resume = useRef<{ at: number; playing: boolean } | null>(null);

  // After React has put the new src on the video, jump to the same moment and keep playing if it was.
  useEffect(() => {
    const v = ref.current;
    const r = resume.current;
    if (!v || !r) return;
    resume.current = null;
    const seek = () => {
      v.currentTime = Math.min(r.at, v.duration || Infinity);
      if (r.playing) v.play().catch(() => {});
    };
    v.addEventListener("loadedmetadata", seek, { once: true });
    v.load();
    return () => v.removeEventListener("loadedmetadata", seek);
  }, [lang]);

  function choose(next: Lang) {
    const v = ref.current;
    if (!v || next === lang) return;
    if (v.currentTime > 0) resume.current = { at: mapTime(v.currentTime, lang, next), playing: !v.paused && !v.ended };
    setLang(next);
  }

  return (
    <div className="md:col-span-2">
      <div role="group" aria-label={t.audio} className="mb-2 flex items-center gap-2 text-sm">
        <span className="text-slate-600">{t.audio}:</span>
        <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-0.5">
          {(Object.keys(NAMES) as Lang[]).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => choose(l)}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${
                lang === l ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:text-slate-900"
              }`}
            >
              🔊 {NAMES[l]}
            </button>
          ))}
        </div>
      </div>
      <video
        ref={ref}
        data-testid="tutorial-video"
        controls
        playsInline
        preload="none"
        poster={tutorialPoster(lang)}
        src={tutorialSrc(lang)}
        aria-label={t.video}
        className="w-full rounded-xl border bg-gray-900 shadow-sm"
      >
        {t.noVideo} <a href={tutorialSrc(lang)}>{t.download}</a>
      </video>
    </div>
  );
}
