export function shapePoints(shape) {
    const pts = [];
    const n = shape === "octagon" ? 8 : 240;
    for (let i = 0; i < n; i++) {
        const a =
            (i / n) * Math.PI * 2 + (shape === "octagon" ? Math.PI / 8 : 0);
        const r = shape === "scalloped" ? 86 + 4 * Math.cos(a * 24) : 90;
        pts.push(
            `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`,
        );
    }
    return pts.join(" ");
}
