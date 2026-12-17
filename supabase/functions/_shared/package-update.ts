import { CAL_URL } from "./gift-card-content.ts";

/** Session update email for a client who bought a package: sessions left, work done so far, what comes next. */
export type PackageUpdateInput = {
  client_name: string; client_email: string; player_name: string;
  package_name: string; sessions_total: number; sessions_used: number;
};

export const sessionsRemaining = (total: number, used: number): number => Math.max(0, total - used);

/** one item per line; leading bullets and blank lines are dropped */
export const toItems = (text: string): string[] =>
  text.split(/\r?\n/).map((s) => s.replace(/^[\s\-•*]+/, "").trim()).filter(Boolean);

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

export const buildPackageUpdate = (pkg: PackageUpdateInput, workedOn: string[], upcoming: string[]) => {
  const remaining = sessionsRemaining(pkg.sessions_total, pkg.sessions_used);
  const firstName = pkg.client_name.trim().split(/\s+/)[0];
  const player = pkg.player_name.trim();
  const forPlayer = player !== "" && player.toLowerCase() !== pkg.client_name.trim().toLowerCase();
  const sessionWord = remaining === 1 ? "session" : "sessions";
  const greeting = `hello ${firstName},`;
  const thanks = forPlayer
    ? `thank you for your commitment to ${player}'s tennis development.`
    : "thank you for your commitment to the game.";
  const status = remaining === 0
    ? `you have now used all ${pkg.sessions_total} sessions in your ${pkg.package_name} package.`
    : `you currently have ${remaining} ${sessionWord} remaining in your ${pkg.package_name} package (${pkg.sessions_used} of ${pkg.sessions_total} completed).`;
  const workedTitle = "here is what we have been working on so far:";
  const upcomingTitle = "what to expect in our upcoming sessions:";
  const booking = remaining === 0 ? "ready for more? book or renew here:" : "book your next session:";
  const closing = `thank you for making me part of ${forPlayer ? `${player}'s` : "your"} tennis journey. let's keep up the good work.`;
  const signoff = ["see you on the court!", "coach z", "contactme@coachziad.com"];

  const text = [
    greeting, "", thanks, "", status, "",
    workedTitle, ...workedOn.map((i) => `- ${i}`), "",
    ...(upcoming.length ? [upcomingTitle, ...upcoming.map((i) => `- ${i}`), ""] : []),
    `${booking} ${CAL_URL}`, "", closing, "", ...signoff,
  ].join("\n");

  const p = (s: string) => `<p style="line-height:1.6;margin:0 0 16px">${s}</p>`;
  const list = (title: string, items: string[]) =>
    `<h2 style="font-family:Georgia,serif;font-size:17px;font-weight:normal;margin:24px 0 8px">${escapeHtml(title)}</h2><ul style="margin:0 0 16px;padding-left:20px;line-height:1.6">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>`;
  const html = `<div style="background:#ffffff;color:#285341;font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:auto;padding:24px"><h1 style="font-family:Georgia,serif;font-size:28px;font-weight:normal;margin:0 0 20px">your court update.</h1>${p(escapeHtml(greeting))}${p(escapeHtml(thanks))}<p style="line-height:1.5;margin:0 0 16px;padding:14px 16px;background:#f4f1e8;border-left:3px solid #c8693a"><strong>${escapeHtml(status)}</strong></p>${list(workedTitle, workedOn)}${upcoming.length ? list(upcomingTitle, upcoming) : ""}${p(`${escapeHtml(booking)} <a href="${CAL_URL}" style="color:#285341">${CAL_URL.replace("https://", "")}</a>`)}${p(escapeHtml(closing))}<p style="white-space:pre-line;line-height:1.6;margin:24px 0 0">${escapeHtml(signoff.join("\n"))}</p></div>`;

  return {
    recipient: pkg.client_email,
    subject: `court update: ${forPlayer ? player : firstName} — ${remaining} ${sessionWord} remaining`,
    remaining, text, html,
  };
};
