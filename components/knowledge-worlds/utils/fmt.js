export const fmt = (cents) =>
    (cents / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
