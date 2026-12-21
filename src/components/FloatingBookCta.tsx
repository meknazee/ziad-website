import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CalendarCheck } from "lucide-react";
import { openCal } from "@/lib/cal";
import { CoachAvatar } from "./CoachAvatar";

export const FloatingBookCta = () => {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const hidden = pathname.startsWith("/book") || pathname.startsWith("/auth");
  if (hidden) return null;

  return (
    <button
      type="button"
      onClick={() => openCal()}
      aria-label="Book a session"
      className={`fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-md border-2 border-accent bg-accent px-5 py-3 text-accent-foreground text-xs font-bold uppercase tracking-[0.14em] shadow-lg transition-all duration-300 hover:opacity-95 hover:-translate-y-0.5 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <CoachAvatar size="xs" className="ring-accent-foreground/40 ring-offset-accent" />
      <CalendarCheck className="hidden h-4 w-4 sm:block" />
      Book a Session
    </button>
  );
};
