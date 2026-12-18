import { describe, expect, it } from "vitest";
import { buildPackageUpdate, packagePresets, packageState, recentWork, sessionsUsed, sessionsRemaining, toItems, validUntil } from "./client-packages";

const pkg = {
  client_name: "Dana Whitfield", client_email: "dana@example.com", player_name: "Leo Whitfield",
  package_name: "set · private lessons · 60 min", sessions_total: 24, sessions_used: 9,
};

describe("client packages", () => {
  it("offers the packages sold on the packages page with their sizes and prices", () => {
    const set60 = packagePresets.find((p) => p.name === "set · private lessons · 60 min");
    expect(set60).toMatchObject({ sessions: 24, minutes: 60, amountCents: 302400 });
    expect(packagePresets.find((p) => p.name === "match · doubles clinics")).toMatchObject({ sessions: 18, amountCents: 91800 });
    expect(packagePresets.find((p) => p.name === "serve masterclass")).toMatchObject({ sessions: 5, amountCents: 27500, validMonths: 4 });
  });
  it("counts sessions remaining and never goes below zero", () => {
    expect(sessionsRemaining(24, 9)).toBe(15);
    expect(sessionsRemaining(12, 12)).toBe(0);
    expect(sessionsRemaining(12, 13)).toBe(0);
  });
  it("preserves the spreadsheet's half-session balance in counts and emails", () => {
    const used = sessionsUsed({ sessions_used_at_start: 26, fractional_sessions_used: 0.5, package_sessions: [] });
    expect(used).toBe(26.5);
    expect(sessionsRemaining(36, used)).toBe(9.5);
    const email = buildPackageUpdate({ ...pkg, sessions_total: 36, sessions_used: used }, ["serve"], []);
    expect(email.text).toContain("9.5 sessions remaining");
  });
  it("marks a package completed, expired, paused or cancelled", () => {
    const p = { status: "active", sessions_total: 12, expires_on: "2027-06-17" };
    expect(packageState(p, 3, "2026-12-17")).toBe("active");
    expect(packageState(p, 12, "2026-12-17")).toBe("completed");
    expect(packageState(p, 3, "2027-06-18")).toBe("expired");
    expect(packageState({ ...p, status: "paused" }, 3, "2026-12-17")).toBe("paused");
    expect(packageState({ ...p, status: "cancelled" }, 12, "2026-12-17")).toBe("cancelled");
  });
  it("works out the valid-until date from the purchase date", () => {
    expect(validUntil("2026-12-17", 6)).toBe("2027-06-17");
  });
  it("starts the update from the latest session notes without repeats", () => {
    const s = (session_date: string, worked_on: string) => ({ id: session_date, session_date, worked_on, created_at: session_date });
    expect(recentWork([s("2026-12-01", "serve consistency, footwork"), s("2026-12-08", "Footwork, game strategy")]))
      .toEqual(["Footwork", "game strategy", "serve consistency"]);
  });
});

describe("session update email", () => {
  const update = buildPackageUpdate(pkg, ["serve consistency", "on-court footwork"], ["point play"]);
  it("goes to the client and tells them how many sessions remain", () => {
    expect(update.recipient).toBe("dana@example.com");
    expect(update.subject).toBe("court update: Leo Whitfield — 15 sessions remaining");
    expect(update.text).toContain("hello Dana,");
    expect(update.text).toContain("you currently have 15 sessions remaining in your set · private lessons · 60 min package");
  });
  it("lists the work done so far and what comes next, and ends on the court", () => {
    expect(update.text).toContain("here is what we have been working on so far:\n- serve consistency\n- on-court footwork");
    expect(update.text).toContain("what to expect in our upcoming sessions:\n- point play");
    expect(update.text).toContain("Leo Whitfield's tennis journey");
    expect(update.text).toContain("see you on the court!");
    expect(update.html).toContain("<li>on-court footwork</li>");
  });
  it("speaks to the client directly when they are the player", () => {
    const own = buildPackageUpdate({ ...pkg, player_name: "", sessions_used: 23 }, ["volleys"], []);
    expect(own.text).toContain("thank you for your commitment to the game.");
    expect(own.text).toContain("you currently have 1 session remaining");
    expect(own.text).not.toContain("what to expect in our upcoming sessions");
  });
  it("turns typed lines into list items", () => {
    expect(toItems("- serve\n\n• footwork \n")).toEqual(["serve", "footwork"]);
  });
});
