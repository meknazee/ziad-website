import { Link, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowRight, CalendarCheck } from "lucide-react";

import portrait from "@/assets/coach-ziad-portrait.jpg";
import { Layout } from "@/components/Layout";
import { CourtBlueprint } from "@/components/CourtBlueprint";
import { CopyEmailButton } from "@/components/CopyEmailButton";
import { HomeDestinationCarousel } from "@/components/HomeDestinationCarousel";
import { ProgramFinder } from "@/components/ProgramFinder";
import { CalInline } from "@/components/CalInline";
import { InquiryForm } from "@/components/InquiryForm";
import { openCal } from "@/lib/cal";

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const applyTrack = (slug: string) => {
    const params = new URLSearchParams(searchParams);
    const current = (params.get("services") || "").split(",").filter(Boolean);
    if (!current.includes(slug)) current.push(slug);
    params.set("services", current.join(","));
    setSearchParams(params, { replace: true });
    document.getElementById("get-in-touch")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Layout>
      {/* Hero with architectural tennis court blueprint */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        <CourtBlueprint className="absolute inset-0 h-full w-full" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/35 via-transparent to-background/80"
        />

        <div className="relative mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-10 md:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-accent">
                <span className="h-0.5 w-8 bg-accent" />
                McLean · Tysons Corner · Greater DC
              </p>

              <h1 className="mt-5 font-display text-5xl sm:text-6xl lg:text-8xl leading-[0.94] tracking-tight text-foreground">
                Coach Z.{" "}
                <span className="text-primary">Train with structure.</span>{" "}
                <span className="text-accent">Compete to win.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground">
                Professional tennis coaching for young athletes and adult enthusiasts in the DMV
                area — private lessons, live ball &amp; doubles clinics, and the Working Athlete
                Playbook.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openCal()}
                  className="inline-flex items-center gap-2 rounded-md border-2 border-foreground bg-foreground px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-background transition hover:-translate-y-0.5 hover:bg-foreground/90"
                >
                  <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                  Book a Session
                </button>
                <a
                  href="#programs"
                  className="inline-flex items-center gap-2 rounded-md border-2 border-primary bg-background/90 px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-primary transition hover:-translate-y-0.5 hover:bg-primary hover:text-primary-foreground"
                >
                  Find Your Program
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-border/80 pt-5 text-sm">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Direct Email
                </span>
                <a
                  href="mailto:contactme@coachziad.com"
                  className="font-medium text-foreground underline underline-offset-4 decoration-accent/50 hover:decoration-accent"
                >
                  contactme@coachziad.com
                </a>
                <CopyEmailButton />
              </div>
            </div>

            <div className="flex flex-col items-center md:items-end">
              <div className="relative">
                <div className="h-56 w-56 sm:h-64 sm:w-64 lg:h-72 lg:w-72 overflow-hidden rounded-full ring-4 ring-primary ring-offset-4 ring-offset-background shadow-court">
                  <img
                    src={portrait}
                    alt="Coach Ziad portrait"
                    width={780}
                    height={975}
                    className="h-full w-full object-cover object-[center_22%]"
                  />
                </div>
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border-2 border-primary bg-primary px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-foreground shadow-soft">
                  Head Tennis Pro · Tuckahoe RC
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Step 1 — swipeable website destinations */}
      <HomeDestinationCarousel />

      {/* Step 2 — which program is right for you */}
      <ProgramFinder onApply={applyTrack} />

      {/* Quote */}
      <section className="border-y border-primary bg-primary text-primary-foreground">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
          <blockquote className="text-center">
            <p className="font-display text-4xl sm:text-5xl md:text-6xl uppercase leading-[0.98] tracking-tight">
              "Coach Z brings elite-level expertise and unmatched energy to every session."
            </p>
            <footer className="mt-6 text-xs font-bold uppercase tracking-[0.28em] text-primary-foreground/75">
              Pass Academy
            </footer>
          </blockquote>
        </div>
      </section>

      {/* Step 3 — book + get in touch */}
      <section id="book" className="mx-auto max-w-6xl px-6 py-16 scroll-mt-24">
        <span className="text-xs uppercase tracking-[0.24em] text-accent font-bold">
          Step Three
        </span>
        <h2 className="mt-3 font-display text-4xl md:text-5xl leading-tight">
          Pick a time, or <span className="text-accent">send a note</span>
        </h2>
        <p className="mt-5 max-w-xl text-muted-foreground leading-relaxed">
          Grab a slot straight from my calendar below — or tell me about your game and I'll get
          back to you within a day.
        </p>
        <div className="mt-10">
          <CalInline />
        </div>
      </section>

      <section id="get-in-touch" className="mx-auto max-w-6xl px-6 pb-24 scroll-mt-24">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          <InquiryForm />
          <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
            <h3 className="font-display text-3xl">Prefer Email?</h3>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Reach me directly anytime — tap copy or open your mail app.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-secondary/40 px-4 py-3">
              <a
                href="mailto:contactme@coachziad.com"
                className="text-sm font-semibold text-foreground underline underline-offset-4 decoration-accent/40 hover:decoration-accent"
              >
                contactme@coachziad.com
              </a>
              <CopyEmailButton />
            </div>
            <p className="mt-6 text-sm text-muted-foreground leading-relaxed">
              Courts: Tuckahoe Recreation Club — McLean, VA. Serving McLean, Tysons Corner, and
              the Greater DC area.
            </p>
            <Link
              to="/services"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 decoration-accent/40 hover:decoration-accent"
            >
              See all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Home;
