"use client";

import { useMeLocale } from "@/components/museum-education/lib/i18n";

/* Hand-drawn SVG illustrations for chapter one (gold line-art on museum black). */

const GOLD = "#C5A06A";
const CHAMP = "#E0BD86";
const TEAL = "#16A6A0";
const IVORY = "#E8E2D8";
const BRONZE = "#705337";
const CHAR = "#101412";

function Defs() {
  return (
    <defs>
      <linearGradient id="me-g-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={CHAMP} />
        <stop offset=".55" stopColor={GOLD} />
        <stop offset="1" stopColor={BRONZE} />
      </linearGradient>
      <linearGradient id="me-g-gold-h" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor={BRONZE} />
        <stop offset=".5" stopColor={CHAMP} />
        <stop offset="1" stopColor={BRONZE} />
      </linearGradient>
      <linearGradient id="me-g-linen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#efe6d4" />
        <stop offset="1" stopColor="#b8a786" />
      </linearGradient>
      <radialGradient id="me-g-glow">
        <stop offset="0" stopColor={CHAMP} stopOpacity=".55" />
        <stop offset="1" stopColor={CHAMP} stopOpacity="0" />
      </radialGradient>
      <pattern id="me-p-bands" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <rect width="22" height="22" fill="url(#me-g-linen)" />
        <rect width="22" height="3" fill="#9c8a68" opacity=".55" />
        <rect y="11" width="22" height="1.5" fill="#fff" opacity=".35" />
      </pattern>
    </defs>
  );
}

/* Lion-shaped embalming bed */
function Bed() {
  return (
    <g>
      <ellipse cx="320" cy="312" rx="230" ry="10" fill="#000" opacity=".5" />
      <rect x="140" y="240" width="360" height="14" rx="4" fill="url(#me-g-gold)" />
      <rect x="150" y="254" width="340" height="6" fill={BRONZE} />
      {[170, 470].map((x) => (
        <g key={x}>
          <path d={`M${x - 8} 260 L${x - 6} 298 Q${x} 304 ${x + 12} 302 L${x + 8} 260 Z`} fill="url(#me-g-gold)" />
          <path d={`M${x - 6} 298 h22`} stroke={BRONZE} strokeWidth="2" />
        </g>
      ))}
      {/* lion head */}
      <path d="M500 240 C512 222 532 218 540 228 C548 238 542 252 530 254 L500 254 Z" fill="url(#me-g-gold)" />
      <circle cx="530" cy="234" r="2.4" fill={CHAR} />
      <path d="M140 240 C132 236 126 240 128 248 L140 252" fill="none" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

const BODY =
  "M432 214 C420 205 380 204 340 206 C300 208 260 212 222 214 C196 215 178 219 170 225 C176 233 196 237 222 237 C260 238 300 239 340 239 C380 239 420 237 432 231 Z";

function LyingBody({ fill = "#cdb48f", stroke = CHAMP }: { fill?: string; stroke?: string }) {
  return (
    <g>
      <path d={BODY} fill={fill} stroke={stroke} strokeWidth="1.5" />
      <circle cx="452" cy="221" r="20" fill={fill} stroke={stroke} strokeWidth="1.5" />
    </g>
  );
}

function SmallJar({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="-34" rx="11" ry="12" fill="url(#me-g-gold)" />
      <rect x="-14" y="-24" width="28" height="4" rx="2" fill={BRONZE} />
      <path d="M-14 -20 C-22 -6 -20 14 -12 22 L12 22 C20 14 22 -6 14 -20 Z" fill="url(#me-g-gold)" />
      <rect x="-3" y="-14" width="6" height="28" rx="2" fill={CHAR} opacity=".35" />
    </g>
  );
}

function Scene({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 640 360" role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <Defs />
      <circle cx="320" cy="200" r="190" fill="url(#me-g-glow)" opacity=".35" />
      {children}
    </svg>
  );
}

export function StageIllustration({ id }: { id: number }) {
  const { t } = useMeLocale();
  switch (id) {
    case 1:
      return (
        <Scene label={t("غسل الجسد في خيمة التطهير", "Washing the body in the tent of purification")}>
          {/* tent of purification */}
          <path d="M110 300 L200 70 L440 70 L530 300" fill="none" stroke={GOLD} strokeOpacity=".35" strokeWidth="2" />
          <path d="M200 70 C260 96 380 96 440 70" fill="none" stroke={GOLD} strokeOpacity=".35" strokeWidth="2" />
          <Bed />
          <LyingBody />
          {/* pouring vessel */}
          <g transform="translate(372 92) rotate(-38)">
            <path d="M-22 -30 C-30 -6 -26 20 -12 30 L12 30 C26 20 30 -6 22 -30 Z" fill="url(#me-g-gold)" />
            <rect x="-14" y="-38" width="28" height="9" rx="3" fill={BRONZE} />
          </g>
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              className="me-drop"
              style={{ animationDelay: `${i * 0.35}s` }}
              d={`M${340 + i * 7} ${140 + (i % 2) * 6} q4 8 0 12 q-4 -4 0 -12z`}
              fill={TEAL}
            />
          ))}
          <path d="M346 134 C344 160 340 180 336 200" stroke={TEAL} strokeWidth="2" strokeDasharray="2 6" fill="none" opacity=".7" />
        </Scene>
      );
    case 2:
      return (
        <Scene label={t("استخراج المخ عبر الأنف", "Extracting the brain through the nose")}>
          {/* Egyptian-style profile, facing right */}
          <path
            d="M250 320 C240 270 236 240 236 210 C220 200 214 170 222 140 C232 96 270 64 318 62 C366 60 404 90 414 136 C418 150 418 160 424 172 L446 200 C450 206 446 212 440 212 L428 214 C430 222 428 230 422 234 C426 242 422 250 414 252 C416 266 408 276 392 276 C370 276 356 282 354 320 Z"
            fill={CHAR}
            stroke="url(#me-g-gold)"
            strokeWidth="3"
          />
          {/* brain area */}
          <path
            d="M262 140 C262 108 292 88 324 88 C360 88 388 110 388 140 C388 160 370 172 326 172 C288 172 262 162 262 140 Z"
            fill={BRONZE}
            opacity=".45"
            stroke={GOLD}
            strokeDasharray="4 5"
          />
          <path d="M290 120 q14 -14 30 0 q14 12 30 0 M285 146 q16 -10 34 0 q16 10 36 -2" stroke={GOLD} fill="none" opacity=".6" />
          {/* eye */}
          <path d="M372 164 q12 -8 26 0 q-12 8 -26 0z" fill={IVORY} />
          <circle cx="385" cy="164" r="3.5" fill={CHAR} />
          <path d="M398 164 l18 4" stroke={CHAR} strokeWidth="3" strokeLinecap="round" />
          {/* bronze hook through nostril */}
          <g className="me-hook">
            <path d="M560 250 L436 204 C420 198 404 186 396 170 C392 160 380 160 378 170" fill="none" stroke={CHAMP} strokeWidth="4" strokeLinecap="round" />
            <rect x="556" y="240" width="56" height="16" rx="6" transform="rotate(20 560 250)" fill="url(#me-g-gold)" />
          </g>
        </Scene>
      );
    case 3:
      return (
        <Scene label={t("استخراج الأحشاء من شق جانبي", "Removing internal organs through a side incision")}>
          <Bed />
          <LyingBody />
          <path d="M318 222 C328 228 344 230 356 226" stroke="#b84d3c" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* heart stays */}
          <path d="M392 216 c-6 -8 -16 -2 -10 6 l10 8 l10 -8 c6 -8 -4 -14 -10 -6z" fill="#b84d3c" opacity=".9" />
          {/* organs rising to jars */}
          {[
            { x: 190, c: "#8a3b2e", d: "M-16 0 C-16 -14 10 -18 18 -6 C24 4 4 12 -16 0Z" },
            { x: 280, c: "#c98b80", d: "M-14 -14 C-20 4 -10 14 -2 12 L-2 -14Z M14 -14 C20 4 10 14 2 12 L2 -14Z" },
            { x: 370, c: "#a76450", d: "M-14 -8 C-14 -18 6 -18 12 -8 C18 2 10 12 -4 10 C-12 8 -14 2 -14 -8Z" },
            { x: 460, c: "#b78670", d: "M-16 -6 q8 -10 16 0 q8 10 16 0 M-16 4 q8 -10 16 0 q8 10 16 0" },
          ].map((o, i) => (
            <g key={i}>
              <path
                d={`M${336 + (i - 1.5) * 8} 214 C ${336} 170 ${o.x} 170 ${o.x} 126`}
                stroke={GOLD}
                strokeDasharray="3 6"
                fill="none"
                opacity=".55"
              />
              <g transform={`translate(${o.x} 140)`} className="me-bob" style={{ animationDelay: `${i * 0.4}s` }}>
                <path d={o.d} fill={o.c} stroke={o.c} strokeWidth={i === 3 ? 5 : 1} strokeLinecap="round" />
              </g>
              <SmallJar x={o.x} y={96} s={0.9} />
            </g>
          ))}
        </Scene>
      );
    case 4:
      return (
        <Scene label={t("تجفيف الجسد بملح النطرون", "Drying the body with natron salt")}>
          <Bed />
          <LyingBody fill="#b89a72" />
          <path
            d="M160 240 C170 196 220 180 300 178 C380 176 450 180 486 210 C494 222 492 236 490 240 Z"
            fill="#e6dfd0"
            opacity=".92"
          />
          {Array.from({ length: 90 }).map((_, i) => {
            const x = 175 + ((i * 53) % 305);
            const y = 190 + ((i * 29) % 46);
            const s = 2 + (i % 3);
            return <rect key={i} x={x} y={y} width={s} height={s} transform={`rotate(45 ${x} ${y})`} fill="#fff" opacity={0.35 + (i % 4) * 0.12} />;
          })}
          {/* day counter */}
          <g transform="translate(320 92)">
            <circle r="46" fill={CHAR} stroke="url(#me-g-gold)" strokeWidth="2" />
            <circle r="56" fill="none" stroke={GOLD} strokeOpacity=".3" strokeDasharray="2 7" className="me-spin-slow" />
            <text y="10" textAnchor="middle" fontSize="34" fill={CHAMP} fontFamily="Reem Kufi, sans-serif">
              40
            </text>
            <text y="32" textAnchor="middle" fontSize="13" fill={GOLD} fontFamily="IBM Plex Sans Arabic, sans-serif">
              {t("يومًا", "days")}
            </text>
          </g>
          <g transform="translate(150 80)">
            <circle r="16" fill={CHAMP} opacity=".9" />
            {Array.from({ length: 8 }).map((_, i) => (
              <path key={i} d="M0 -24 V-32" stroke={CHAMP} strokeWidth="2" transform={`rotate(${i * 45})`} />
            ))}
          </g>
          <path d="M490 76 a16 16 0 1 0 14 24 a12 12 0 1 1 -14 -24z" fill={IVORY} opacity=".8" />
        </Scene>
      );
    case 5:
      return (
        <Scene label={t("حشو الجسد وتعطيره", "Stuffing and anointing the body")}>
          <Bed />
          <LyingBody fill="#8f7352" />
          {[230, 270, 310, 350, 390].map((x, i) => (
            <rect key={x} x={x} y={208 + (i % 2) * 6} width="30" height="16" rx="8" fill="url(#me-g-linen)" stroke="#9c8a68" />
          ))}
          {/* resin bowl with fragrant smoke */}
          <g transform="translate(150 150)">
            <path d="M-34 0 h68 c-4 26 -20 36 -34 36 s-30 -10 -34 -36z" fill="url(#me-g-gold)" />
            <ellipse cx="0" cy="0" rx="34" ry="7" fill="#7b3f16" />
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                className="me-smoke"
                style={{ animationDelay: `${i * 0.9}s` }}
                d={`M${-12 + i * 12} -6 c-12 -18 12 -26 0 -44 c-10 -16 10 -24 2 -40`}
                stroke={CHAMP}
                strokeOpacity=".55"
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
          {/* oil flask */}
          <g transform="translate(500 140)">
            <path d="M-8 -36 h16 v12 c14 6 20 20 20 34 c0 20 -14 30 -28 30 s-28 -10 -28 -30 c0 -14 6 -28 20 -34z" fill={TEAL} opacity=".85" />
            <path d="M-6 -6 c-8 4 -12 14 -10 24" stroke="#fff" strokeOpacity=".5" fill="none" strokeWidth="3" strokeLinecap="round" />
          </g>
          <path d="M476 178 q-30 10 -46 32" stroke={TEAL} strokeDasharray="2 6" fill="none" />
        </Scene>
      );
    case 6:
      return (
        <Scene label={t("لف الجسد بشرائط الكتان ووضع التمائم", "Wrapping the body in linen strips and placing amulets")}>
          <Bed />
          <path d={BODY} fill="url(#me-p-bands)" stroke={CHAMP} strokeWidth="1.5" />
          <circle cx="452" cy="221" r="20" fill="url(#me-p-bands)" stroke={CHAMP} strokeWidth="1.5" />
          {/* unrolling linen strip */}
          <path d="M226 214 C220 160 260 120 300 110 C340 100 360 80 380 60" stroke="url(#me-g-linen)" strokeWidth="12" fill="none" strokeLinecap="round" opacity=".9" />
          {/* scarab amulet */}
          <g transform="translate(470 110)" className="me-bob">
            <circle r="34" fill="url(#me-g-glow)" />
            <ellipse cy="6" rx="14" ry="18" fill={TEAL} />
            <circle cy="-16" r="8" fill={TEAL} />
            <path d="M0 -10 V24 M-14 0 h28" stroke={CHAR} strokeWidth="2" />
            <path d="M-14 -4 l-12 -8 M-14 10 l-14 4 M14 -4 l12 -8 M14 10 l14 4" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* eye of Horus (wedjat) */}
          <g transform="translate(160 110)" className="me-bob" style={{ animationDelay: "-1.2s" }}>
            <circle r="34" fill="url(#me-g-glow)" />
            <path d="M-24 0 q24 -18 48 0 q-24 14 -48 0z" fill="none" stroke={CHAMP} strokeWidth="3" />
            <circle r="7" fill={CHAMP} />
            <path d="M-26 -10 q26 -16 52 -4" stroke={CHAMP} strokeWidth="3" fill="none" />
            <path d="M-4 8 l-6 20 M6 8 c4 8 14 10 18 4" stroke={CHAMP} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        </Scene>
      );
    default:
      return (
        <Scene label={t("القناع الجنائزي والتابوت", "The funerary mask and coffin")}>
          {/* funerary mask */}
          <g transform="translate(230 186)">
            <path d="M-92 -96 C-70 -130 70 -130 92 -96 L104 40 C106 80 70 104 54 112 L-54 112 C-70 104 -106 80 -104 40 Z" fill="url(#me-g-gold)" />
            {Array.from({ length: 9 }).map((_, i) => (
              <path key={i} d={`M${-100 + i * 2} ${-60 + i * 18} H${100 - i * 2}`} stroke={TEAL} strokeOpacity=".7" strokeWidth="5" />
            ))}
            <path d="M-56 -86 C-40 -100 40 -100 56 -86 L58 24 C56 60 30 80 0 82 C-30 80 -56 60 -58 24 Z" fill="url(#me-g-gold)" stroke={BRONZE} />
            <path d="M-38 -24 q16 -10 30 0 q-16 8 -30 0z M8 -24 q16 -10 30 0 q-16 8 -30 0z" fill={IVORY} />
            <circle cx="-23" cy="-24" r="4.5" fill={CHAR} />
            <circle cx="23" cy="-24" r="4.5" fill={CHAR} />
            <path d="M-40 -36 q16 -8 32 -2 M8 -38 q16 -6 32 2 M-8 -24 l-34 8 M8 -24 l34 8" stroke={CHAR} strokeWidth="3" fill="none" />
            <path d="M0 -14 v26 m-8 0 h16" stroke={BRONZE} strokeWidth="3" />
            <path d="M-14 44 q14 8 28 0" stroke={BRONZE} strokeWidth="4" fill="none" />
            <rect x="-10" y="82" width="20" height="40" rx="6" fill="url(#me-g-gold)" stroke={BRONZE} />
            <path d="M-20 -104 C-16 -126 16 -126 20 -104" fill={TEAL} />
          </g>
          {/* coffin silhouette */}
          <g transform="translate(470 60)">
            <path d="M0 0 C40 0 56 30 56 62 C66 84 66 108 62 136 C58 190 46 230 34 270 Q0 282 -34 270 C-46 230 -58 190 -62 136 C-66 108 -66 84 -56 62 C-56 30 -40 0 0 0Z" fill={CHAR} stroke="url(#me-g-gold)" strokeWidth="3" />
            <ellipse cx="0" cy="56" rx="22" ry="27" fill="url(#me-g-gold)" opacity=".85" />
            <path d="M-46 110 q46 30 92 0" stroke={TEAL} strokeWidth="4" fill="none" />
            <path d="M-42 124 q42 30 84 0" stroke={GOLD} strokeWidth="3" fill="none" />
            <rect x="-8" y="160" width="16" height="96" fill={GOLD} opacity=".7" />
          </g>
          {/* opening of the mouth adze */}
          <path d="M360 300 L410 250 l12 10" stroke={CHAMP} strokeWidth="5" fill="none" strokeLinecap="round" />
        </Scene>
      );
  }
}

/* Large anthropoid coffin used in the chapter one hero. */
export function HeroCoffin() {
  const { t } = useMeLocale();
  return (
    <svg viewBox="0 0 400 440" role="img" aria-label={t("تابوت مصري قديم مذهّب", "Gilded ancient Egyptian anthropoid coffin")} className="me-coffin">
      <Defs />
      <defs>
        <clipPath id="me-coffin-clip">
          <path id="me-coffin-shape" d="M200 26 C252 26 284 58 286 108 C304 138 310 172 304 212 C300 282 284 344 264 398 Q200 420 136 398 C116 344 100 282 96 212 C90 172 96 138 114 108 C116 58 148 26 200 26 Z" />
        </clipPath>
        <linearGradient id="me-coffin-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".45" />
          <stop offset=".35" stopColor="#000" stopOpacity="0" />
          <stop offset=".7" stopColor="#fff" stopOpacity=".08" />
          <stop offset="1" stopColor="#000" stopOpacity=".5" />
        </linearGradient>
      </defs>
      {/* sun disk */}
      <circle cx="200" cy="150" r="150" fill="url(#me-g-glow)" opacity=".6" />
      {Array.from({ length: 24 }).map((_, i) => (
        <path key={i} d="M200 -6 V20" stroke={GOLD} strokeOpacity=".25" transform={`rotate(${i * 15} 200 150) translate(0 -14)`} />
      ))}
      <ellipse cx="200" cy="420" rx="120" ry="10" fill="#000" opacity=".6" />
      <g clipPath="url(#me-coffin-clip)">
        <rect width="400" height="440" fill="url(#me-g-gold)" />
        {/* nemes stripes */}
        {Array.from({ length: 16 }).map((_, i) => (
          <rect key={i} x="80" y={40 + i * 11} width="240" height="5" fill={TEAL} opacity={i < 13 ? 0.75 : 0} />
        ))}
        {/* face */}
        <path d="M164 64 C176 52 224 52 236 64 L240 140 C238 168 222 182 200 184 C178 182 162 168 160 140 Z" fill="url(#me-g-gold)" stroke={BRONZE} />
        <path d="M172 104 q12 -8 22 0 q-12 6 -22 0z M206 104 q12 -8 22 0 q-12 6 -22 0z" fill={IVORY} />
        <circle cx="183" cy="104" r="3.6" fill={CHAR} />
        <circle cx="217" cy="104" r="3.6" fill={CHAR} />
        <path d="M168 94 q14 -8 28 -2 M204 92 q14 -6 28 2 M194 104 l-28 6 M206 104 l28 6" stroke={CHAR} strokeWidth="2.6" fill="none" />
        <path d="M200 112 v22 m-6 0 h12" stroke={BRONZE} strokeWidth="2.4" />
        <path d="M190 152 q10 6 20 0" stroke={BRONZE} strokeWidth="3" fill="none" />
        <rect x="193" y="182" width="14" height="30" rx="5" fill="url(#me-g-gold)" stroke={BRONZE} />
        {/* broad collar */}
        {Array.from({ length: 6 }).map((_, i) => (
          <path
            key={i}
            d={`M${104 - i * 4} ${196 + i * 12} Q200 ${262 + i * 14} ${296 + i * 4} ${196 + i * 12}`}
            stroke={i % 2 ? TEAL : CHAMP}
            strokeWidth="7"
            fill="none"
            opacity=".9"
          />
        ))}
        {/* crossed arms with crook and flail */}
        <path d="M128 262 L230 298" stroke="url(#me-g-gold-h)" strokeWidth="22" strokeLinecap="round" />
        <path d="M272 262 L170 298" stroke="url(#me-g-gold-h)" strokeWidth="22" strokeLinecap="round" />
        <path d="M236 290 l18 -46 q8 -12 -4 -16" stroke={TEAL} strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M164 290 l-14 -44 M150 246 l-10 -10 M150 246 l-4 -14 M150 246 l4 -14" stroke={CHAMP} strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* wings */}
        {Array.from({ length: 7 }).map((_, i) => (
          <g key={i}>
            <path d={`M200 322 Q${150 - i * 4} ${312 + i * 3} ${100 + i * 2} ${310 + i * 10}`} stroke={i % 2 ? TEAL : CHAMP} strokeWidth="5" fill="none" />
            <path d={`M200 322 Q${250 + i * 4} ${312 + i * 3} ${300 - i * 2} ${310 + i * 10}`} stroke={i % 2 ? TEAL : CHAMP} strokeWidth="5" fill="none" />
          </g>
        ))}
        {/* inscription column */}
        <rect x="186" y="342" width="28" height="80" fill={CHAR} />
        {[350, 364, 378, 392, 406].map((y, i) => (
          <g key={y} fill={CHAMP}>
            {i % 3 === 0 && <path d={`M192 ${y + 4} q8 -8 16 0`} stroke={CHAMP} strokeWidth="2" fill="none" />}
            {i % 3 === 1 && <circle cx="200" cy={y + 3} r="4" />}
            {i % 3 === 2 && <path d={`M193 ${y} h14 M200 ${y} v8`} stroke={CHAMP} strokeWidth="2" />}
          </g>
        ))}
        <rect width="400" height="440" fill="url(#me-coffin-shade)" />
      </g>
      <use href="#me-coffin-shape" fill="none" stroke={CHAMP} strokeOpacity=".7" strokeWidth="2" />
    </svg>
  );
}

/* Small icons used on the "why" cards */
export function Glyph({ name }: { name: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden>
      {name === "ankh" && (
        <g {...p}>
          <ellipse cx="16" cy="9" rx="5" ry="6.5" />
          <path d="M16 15.5V29M8 16h16" />
        </g>
      )}
      {name === "sun" && (
        <g {...p}>
          <circle cx="16" cy="15" r="6" />
          <path d="M4 26h24M8 22h16M16 3v3M6.5 6.5l2 2M25.5 6.5l-2 2" />
        </g>
      )}
      {name === "djed" && (
        <g {...p}>
          <path d="M13 29V9h6v20M10 9h12M10 12.5h12M10 16h12M12 6h8" />
        </g>
      )}
      {name === "eye" && (
        <g {...p}>
          <path d="M3 14q13-10 26 0q-13 8-26 0z" />
          <circle cx="16" cy="14" r="3" />
          <path d="M14 18l-3 10M18 18c2 4 6 5 8 3M3 9q13-8 26-2" />
        </g>
      )}
    </svg>
  );
}
