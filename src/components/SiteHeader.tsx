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
  { to: "/playbook", label: "playbook" },
  { to: "/gift-cards", label: "gift cards" },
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
        <Link to="/" className="flex items-center gap-2 font-display text-xl tracking-tight">
          <CoachAvatar size="sm" />
          coach z
          <span className="text-muted-foreground font-sans text-xs ml-1 hidden sm:inline">/ tennis coach</span>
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
            className={`rounded-full px-5 py-2 transition-all duration-300 ${
              emphasize
                ? "bg-accent text-accent-foreground shadow-md scale-105"
                : "bg-foreground text-background hover:bg-foreground/90"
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
