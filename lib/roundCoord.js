// Rounds trig-derived numbers (Math.cos / Math.sin) before they are rendered.
// Different JS engines can disagree on the last floating-point digits, which makes
// the server-rendered SVG/style values differ from the client ones (hydration mismatch).
export function roundCoord(value, digits = 3) {
    const factor = 10 ** digits;
    return Math.round(value * factor) / factor;
}
