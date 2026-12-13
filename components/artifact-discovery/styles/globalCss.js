import { C } from "@/lib/colors";

export const GLOBAL_CSS = `
.mm-root { font-family: var(--font-mm-body), system-ui, sans-serif; }
.mm-display { font-family: var(--font-mm-display), serif; font-weight: 600; }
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
  box-shadow: inset 0 0 0 1px rgba(217,188,142,0.24), inset 0 -18px 40px rgba(0,0,0,0.55), inset 0 14px 30px rgba(255,230,190,0.08);
}

.mm-btn-primary {
  background: ${C.champagne};
  color: ${C.black};
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.22);
  transition: background-color .2s, transform .2s, opacity .2s;
}
.mm-btn-primary:hover:not(:disabled) { background: #E4CCA4; transform: translateY(-1px); box-shadow: none; }
.mm-btn-ghost { border: 1px solid rgba(234,228,218,0.16); color: ${C.ivory}; background: ${C.charcoal}; transition: color .2s, background-color .2s, border-color .2s; }
.mm-btn-ghost:hover { border-color: ${C.gold}66; color: ${C.champagne}; background: ${C.raised}; }
.mm-icon-btn { border: 1px solid rgba(234,228,218,0.14); color: ${C.champagne}; background: ${C.charcoal}; transition: color .2s, background-color .2s, border-color .2s; }
.mm-icon-btn:hover { border-color: ${C.turquoise}; color: ${C.turquoise}; }
.mm-seg { color: ${C.gray}; transition: color .2s, background-color .2s; }
.mm-seg:hover { color: ${C.ivory}; }
.mm-seg[aria-pressed="true"], .mm-seg[aria-selected="true"] { background: ${C.turquoise}; color: ${C.black}; }
.mm-navlink { color: ${C.gray}; transition: color .2s; }
.mm-navlink:hover { color: ${C.champagne}; }
.mm-chip { border: 1px solid rgba(234,228,218,0.12); color: ${C.ivory}; background: ${C.charcoal}; transition: color .2s, background-color .2s, border-color .2s; }
.mm-chip:hover { border-color: ${C.turquoise}88; }
.mm-chip[aria-pressed="true"] { border-color: ${C.champagne}; background: ${C.raised}; color: ${C.champagne}; }
.mm-panel { border: 1px solid rgba(234,228,218,0.09); background: ${C.charcoal}; }
.mm-option { border: 1px solid rgba(234,228,218,0.09); background: ${C.black}; transition: color .2s, background-color .2s, border-color .2s; }
.mm-option:hover { border-color: ${C.turquoise}77; }
.mm-option[data-on="true"] { border-color: ${C.turquoise}; background: ${C.turquoise}14; }
.mm-step[data-active="true"] { background: ${C.raised}; }
.mm-step:hover { background: ${C.gold}0d; }
.mm-evidence { border: 1px solid rgba(234,228,218,0.12); background: ${C.charcoal}; transition: border-color .2s, background-color .2s, transform .2s; }
.mm-evidence:hover { border-color: ${C.turquoise}99; transform: translateY(-2px); }
.mm-evidence[data-active="true"] { border-color: ${C.turquoise}; background: ${C.raised}; }
.mm-portal { border: 1px solid rgba(234,228,218,0.09); transition: transform .3s cubic-bezier(.22,1,.36,1), border-color .3s; }
.mm-portal:hover { transform: translateY(-3px); border-color: ${C.gold}55; }

.mm-grid {
  background-image: linear-gradient(${C.gold}0d 1px, transparent 1px), linear-gradient(90deg, ${C.gold}0d 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
}

@keyframes mm-spin { to { transform: rotate(360deg); } }
@keyframes mm-spin-rev { to { transform: rotate(-360deg); } }
.mm-orbit-slow { animation: mm-spin 120s linear infinite; }
.mm-orbit-rev { animation: mm-spin-rev 80s linear infinite; }
.mm-ping { animation: none; opacity: 0.45; }
.mm-pulse-dot { animation: none; }
.mm-particle { display: none; }

@media (prefers-reduced-motion: reduce) {
  .mm-orbit-slow, .mm-orbit-rev { animation: none !important; }
  .mm-portal:hover, .mm-btn-primary:hover:not(:disabled), .mm-evidence:hover { transform: none; }
}
`;
