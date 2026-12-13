import type { HeadKind } from "../data/canopic";

const EYE = "#050707";

function Head({ head }: { head: HeadKind }) {
  switch (head) {
    case "human":
      return (
        <g>
          <path d="M19 14 C21 5 41 3 45 14 L47 42 L17 42 Z" fill="currentColor" opacity=".55" />
          <path d="M21 15 C18 18 16 23 17 27 L12 31 L16 33 C16 38 19 41 25 42 L33 42 L35 15 Z" fill="currentColor" />
          <circle cx="22" cy="24" r="1.6" fill={EYE} />
          <path d="M19 22 h7" stroke={EYE} strokeWidth="1.2" />
        </g>
      );
    case "baboon":
      return (
        <g>
          <path d="M38 13 C52 17 53 38 45 42 L30 42 Z" fill="currentColor" opacity=".55" />
          <circle cx="32" cy="26" r="12" fill="currentColor" />
          <ellipse cx="19" cy="31" rx="9" ry="7" fill="currentColor" />
          <circle cx="25" cy="23" r="1.8" fill={EYE} />
          <path d="M21 20 q5 -3 9 0" stroke={EYE} strokeWidth="1.2" fill="none" />
          <circle cx="12" cy="30" r="1" fill={EYE} />
        </g>
      );
    case "jackal":
      return (
        <g>
          <ellipse cx="34" cy="31" rx="10" ry="10" fill="currentColor" />
          <path d="M27 26 L6 32 L8 36 L29 38 Z" fill="currentColor" />
          <path d="M31 23 L34 3 L41 21 Z M37 23 L44 6 L46 25 Z" fill="currentColor" />
          <circle cx="29" cy="28" r="1.6" fill={EYE} />
          <circle cx="7" cy="33" r="1.2" fill={EYE} />
        </g>
      );
    case "falcon":
      return (
        <g>
          <path d="M36 14 C50 16 52 36 46 42 L30 42 Z" fill="currentColor" opacity=".55" />
          <circle cx="32" cy="27" r="12" fill="currentColor" />
          <path d="M21 23 Q11 25 13 35 Q17 30 22 31 Z" fill="currentColor" />
          <circle cx="26" cy="25" r="2" fill={EYE} />
          <path d="M26 27 q0 6 -3 9" stroke={EYE} strokeWidth="1.4" fill="none" />
        </g>
      );
  }
}

/** Small side-view canopic jar used in cards, transitions and matching targets. */
export function MiniJar({ head, className }: { head: HeadKind; className?: string }) {
  return (
    <svg viewBox="0 0 60 100" className={className} aria-hidden>
      <Head head={head} />
      <rect x="13" y="41" width="34" height="5" rx="2" fill="currentColor" opacity=".8" />
      <path d="M14 46 C5 60 7 84 16 96 L44 96 C53 84 55 60 46 46 Z" fill="currentColor" />
      <rect x="27" y="54" width="6" height="34" rx="2" fill={EYE} opacity=".35" />
      <path d="M14 60 H46" stroke={EYE} strokeOpacity=".25" />
    </svg>
  );
}
