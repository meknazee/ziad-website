/** Shared display-only gift-card content for browser PDFs and server emails. */
export const CAL_URL = "https://cal.com/coach-ziad";
export const formatUsd = (cents: number): string =>
  `$${(cents / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
export const describeLessons = (slug: string, count: number): string => {
  const descriptions: Record<string, [string, string]> = {
    "private-60": ["private lesson", "60 min"],
    "private-90": ["private lesson", "90 min"],
    "semi-private-60": ["semi-private lesson", "60 min"],
  };
  const t = descriptions[slug];
  return t ? `${count} ${t[0]}${count === 1 ? "" : "s"} · ${t[1]}` : `${count} lessons`;
};
