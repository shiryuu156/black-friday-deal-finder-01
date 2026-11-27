// Formatting helpers for DealHound: money, discounts, check times and the
// honest deal signal. One job only — no HTML, no state.

export const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const usdWhole = (n) =>
  Number.isInteger(n) ? `$${n.toLocaleString("en-US")}` : usd(n);

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// "27 Nov 2026, 07:20 UTC" — short, and honest about the time zone.
export const day = (iso) => {
  const dt = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getUTCDate()} ${months[dt.getUTCMonth()]} ${dt.getUTCFullYear()}, ${pad(dt.getUTCHours())}:${pad(dt.getUTCMinutes())} UTC`;
};

export const SIGNAL_LABELS = {
  "new-low": "NEW LOW",
  strong: "STRONG DEAL",
  routine: "ROUTINE",
};

export const signalLabel = (d) => SIGNAL_LABELS[d.signal] ?? "DEAL";
