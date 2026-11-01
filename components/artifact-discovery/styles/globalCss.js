import { C } from "@/lib/colors";

export const GLOBAL_CSS = `
.mm-root { font-family: var(--font-mm-body), system-ui, sans-serif; }
.mm-display { font-family: var(--font-mm-display), serif; font-weight: 700; }
.mm-root ::selection { background: ${C.turquoise}; color: ${C.black}; }
.mm-root :focus-visible { outline: 2px solid ${C.turquoise}; outline-offset: 3px; }

.mm-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.mm-sheen {
  background: linear-gradient(115deg, transparent 30%, rgba(255,236,200,0.22) 48%, rgba(255,236,200,0.05) 56%, transparent 70%);
  background-size: 260% 260%;
  background-position: var(--mm-sheen, 50%) 50%;
  mix-blend-mode: screen;
}
.mm-rim {
  box-shadow: inset 0 0 0 1px rgba(224,189,134,0.28), inset 0 -18px 40px rgba(0,0,0,0.55), inset 0 14px 30px rgba(255,230,190,0.08);
}

.mm-btn-primary {
  background: linear-gradient(135deg, ${C.champagne}, ${C.gold});
  color: ${C.black};
  box-shadow: 0 10px 30px -10px ${C.gold}99;
}
.mm-btn-primary:hover:not(:disabled) { box-shadow: 0 14px 40px -10px ${C.champagne}cc; transform: translateY(-1px); }
.mm-btn-ghost { border: 1px solid ${C.gold}55; color: ${C.ivory}; background: ${C.black}66; }
.mm-btn-ghost:hover { border-color: ${C.turquoise}; color: ${C.turquoise}; }
.mm-icon-btn { border: 1px solid ${C.gold}40; color: ${C.champagne}; background: ${C.black}88; }
.mm-icon-btn:hover { border-color: ${C.turquoise}; color: ${C.turquoise}; }
.mm-seg { color: ${C.gray}; transition: all .3s; }
.mm-seg:hover { color: ${C.ivory}; }
.mm-seg[aria-pressed="true"], .mm-seg[aria-selected="true"] { background: ${C.turquoise}; color: ${C.black}; }
.mm-navlink { color: ${C.gray}; }
.mm-navlink:hover { color: ${C.champagne}; }
.mm-chip { border: 1px solid ${C.gold}33; color: ${C.ivory}; background: ${C.black}66; transition: all .3s; }
.mm-chip:hover { border-color: ${C.turquoise}88; }
.mm-chip[aria-pressed="true"] { border-color: ${C.champagne}; background: ${C.gold}22; color: ${C.champagne}; }
.mm-panel { border: 1px solid ${C.gold}22; background: linear-gradient(160deg, ${C.charcoal}f2, ${C.black}f2); box-shadow: 0 30px 80px -40px #000; }
.mm-option { border: 1px solid ${C.gold}26; background: ${C.black}66; transition: all .3s; }
.mm-option:hover { border-color: ${C.turquoise}77; }
.mm-option[data-on="true"] { border-color: ${C.turquoise}; background: ${C.turquoise}14; box-shadow: 0 0 0 1px ${C.turquoise}44, 0 10px 30px -15px ${C.turquoise}88; }
.mm-step[data-active="true"] { background: ${C.gold}14; }
.mm-step:hover { background: ${C.gold}0d; }
.mm-evidence { border: 1px solid ${C.gold}33; background: ${C.black}cc; backdrop-filter: blur(6px); transition: all .35s; }
.mm-evidence:hover { border-color: ${C.turquoise}99; scale: 1.04; }
.mm-evidence[data-active="true"] { border-color: ${C.turquoise}; box-shadow: 0 0 30px -6px ${C.turquoise}99; }
.mm-portal { border: 1px solid ${C.gold}22; box-shadow: 0 30px 60px -30px #000; transition: transform .6s cubic-bezier(.22,1,.36,1), box-shadow .6s; }
.mm-portal:hover { transform: translateY(-6px) perspective(900px) rotateX(2deg); box-shadow: 0 40px 80px -30px ${C.gold}55; }

.mm-grid {
  background-image: linear-gradient(${C.gold}0d 1px, transparent 1px), linear-gradient(90deg, ${C.gold}0d 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
}

@keyframes mm-spin { to { transform: rotate(360deg); } }
@keyframes mm-spin-rev { to { transform: rotate(-360deg); } }
@keyframes mm-ping { 0% { transform: scale(1); opacity: .9; } 80%, 100% { transform: scale(2); opacity: 0; } }
@keyframes mm-pulse { 50% { opacity: .35; } }
@keyframes mm-float { 0%, 100% { transform: translateY(0); opacity: 0; } 20%, 80% { opacity: .8; } 50% { transform: translateY(-40px); } }
.mm-orbit-slow { animation: mm-spin 120s linear infinite; }
.mm-orbit-rev { animation: mm-spin-rev 80s linear infinite; }
.mm-ping { animation: mm-ping 2.2s cubic-bezier(0,0,.2,1) infinite; }
.mm-pulse-dot { animation: mm-pulse 2.4s ease-in-out infinite; }
.mm-particle { animation: mm-float 8s ease-in-out infinite; opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .mm-orbit-slow, .mm-orbit-rev, .mm-ping, .mm-pulse-dot, .mm-particle { animation: none !important; }
  .mm-particle { opacity: .5; }
  .mm-portal:hover, .mm-btn-primary:hover:not(:disabled) { transform: none; }
}
`;
