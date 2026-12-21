import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { openCal } from "@/lib/cal";
import { CoachAvatar } from "./CoachAvatar";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/services", label: "Services" },
  { to: "/packages", label: "Packages" },
  { to: "/playbook", label: "Playbook" },
  { to: "/gift-cards", label: "Gift Cards" },
];

export const SiteHeader = () => {
  const [open, setOpen] = useState(false);
  const [emphasize, setEmphasize] = useState(false);
  useEffect(() => {
    const onScroll = () => setEmphasize(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2.5 font-display text-2xl font-bold uppercase tracking-wide">
          <CoachAvatar size="sm" />
          <span>Coach Z</span>
          <span className="hidden sm:inline font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground border-l border-border pl-2.5">
            Tennis Coach
          </span>
        </Link>
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm whitespace-nowrap">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `transition-colors ${isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => openCal()}
            className={`rounded-md border-2 px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-all duration-200 hover:-translate-y-0.5 ${
              emphasize
                ? "border-accent bg-accent text-accent-foreground shadow-md"
                : "border-foreground bg-foreground text-background hover:bg-foreground/90"
            }`}
          >
            Book a Session
          </button>
        </nav>
        <button
          className="lg:hidden p-3 -mr-2"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="lg:hidden border-t border-border bg-background">
          <nav className="flex flex-col px-6 py-4 gap-1 text-base">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `py-3 ${isActive ? "text-foreground font-medium" : "text-muted-foreground"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
