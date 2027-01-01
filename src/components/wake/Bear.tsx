// Cartoon bear: asleep next to a ringing alarm clock, or standing up and waving.
export function Bear({ awake }: { awake: boolean }) {
  return (
    <svg viewBox="0 0 320 220" role="img" aria-label={awake ? "The bear is awake and standing up" : "A bear sleeping next to a ringing alarm clock"} className="h-auto w-full max-w-md">
      {/* ground */}
      <ellipse cx="160" cy="200" rx="150" ry="12" fill="#d9f99d" />

      {/* alarm clock */}
      <g className={awake ? "" : "wake-ring"} style={{ transformOrigin: "262px 150px" }}>
        <circle cx="248" cy="128" r="9" fill="#f59e0b" />
        <circle cx="276" cy="128" r="9" fill="#f59e0b" />
        <circle cx="262" cy="152" r="26" fill="#ef4444" />
        <circle cx="262" cy="152" r="20" fill="#fff" />
        <line x1="262" y1="152" x2="262" y2="138" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
        <line x1="262" y1="152" x2="272" y2="156" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
        <line x1="246" y1="176" x2="240" y2="186" stroke="#7f1d1d" strokeWidth="4" strokeLinecap="round" />
        <line x1="278" y1="176" x2="284" y2="186" stroke="#7f1d1d" strokeWidth="4" strokeLinecap="round" />
        {!awake && (
          <g stroke="#ef4444" strokeWidth="3" strokeLinecap="round" className="wake-blink">
            <path d="M226 118 l-10 -8" />
            <path d="M298 118 l10 -8" />
            <path d="M222 140 l-12 0" />
            <path d="M302 140 l12 0" />
          </g>
        )}
      </g>

      {awake ? (
        // standing, waving bear
        <g className="wake-pop">
          <ellipse cx="130" cy="150" rx="42" ry="50" fill="#92400e" />
          <ellipse cx="130" cy="160" rx="26" ry="32" fill="#d6a16b" />
          <ellipse cx="108" cy="196" rx="14" ry="8" fill="#78350f" />
          <ellipse cx="152" cy="196" rx="14" ry="8" fill="#78350f" />
          <g className="wake-wave" style={{ transformOrigin: "168px 128px" }}>
            <ellipse cx="180" cy="104" rx="11" ry="26" fill="#92400e" transform="rotate(25 180 104)" />
          </g>
          <ellipse cx="90" cy="150" rx="11" ry="24" fill="#92400e" transform="rotate(15 90 150)" />
          <circle cx="102" cy="58" r="14" fill="#92400e" />
          <circle cx="158" cy="58" r="14" fill="#92400e" />
          <circle cx="102" cy="58" r="7" fill="#d6a16b" />
          <circle cx="158" cy="58" r="7" fill="#d6a16b" />
          <circle cx="130" cy="84" r="36" fill="#92400e" />
          <ellipse cx="130" cy="96" rx="17" ry="13" fill="#d6a16b" />
          <ellipse cx="130" cy="90" rx="6" ry="4.5" fill="#1f2937" />
          <path d="M122 101 q8 7 16 0" stroke="#1f2937" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="116" cy="76" r="5" fill="#1f2937" />
          <circle cx="144" cy="76" r="5" fill="#1f2937" />
          <circle cx="117.5" cy="74.5" r="1.6" fill="#fff" />
          <circle cx="145.5" cy="74.5" r="1.6" fill="#fff" />
        </g>
      ) : (
        // sleeping bear lying on its side
        <g className="wake-breathe" style={{ transformOrigin: "120px 190px" }}>
          <ellipse cx="128" cy="168" rx="82" ry="34" fill="#92400e" />
          <ellipse cx="136" cy="178" rx="52" ry="18" fill="#d6a16b" />
          <ellipse cx="196" cy="190" rx="18" ry="9" fill="#78350f" />
          <ellipse cx="160" cy="194" rx="16" ry="8" fill="#78350f" />
          <circle cx="38" cy="130" r="12" fill="#92400e" />
          <circle cx="38" cy="130" r="6" fill="#d6a16b" />
          <circle cx="58" cy="158" r="32" fill="#92400e" />
          <circle cx="76" cy="130" r="12" fill="#92400e" />
          <circle cx="76" cy="130" r="6" fill="#d6a16b" />
          <ellipse cx="46" cy="170" rx="15" ry="11" fill="#d6a16b" />
          <ellipse cx="40" cy="166" rx="5" ry="4" fill="#1f2937" />
          <path d="M52 150 q6 5 12 0" stroke="#1f2937" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M70 152 q6 5 12 0" stroke="#1f2937" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <ellipse cx="96" cy="184" rx="22" ry="9" fill="#78350f" />
        </g>
      )}

      {!awake && (
        <g fill="#2563eb" fontWeight="700" fontFamily="sans-serif">
          <text x="86" y="112" fontSize="18" className="wake-z wake-z1">z</text>
          <text x="100" y="92" fontSize="24" className="wake-z wake-z2">z</text>
          <text x="118" y="66" fontSize="30" className="wake-z wake-z3">Z</text>
        </g>
      )}
    </svg>
  );
}
