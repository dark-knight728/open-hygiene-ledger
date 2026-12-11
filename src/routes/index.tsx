import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, CircleDashed, ClipboardList, Flag, Timer } from "lucide-react";
import type { ReactNode } from "react";

import { LoadingBlock, PageHeader, Panel } from "@/components/page-parts";
import { STATUS_META, StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { useLedger } from "@/hooks/use-ledger";
import {
  ROUNDS,
  STATUSES,
  findInspection,
  formatDate,
  summarize,
  type LedgerState,
} from "@/lib/ledger";
import { cn } from "@/lib/utils";

const TITLE = "Open Hygiene Ledger — today's hygiene cards";
const DESCRIPTION =
  "Six pilot hygiene points on campus with twice-daily check rounds. Student prototype with illustrative records only.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { state, today } = useLedger();
  return (
    <>
      <PageHeader eyebrow="Design Thinking / Assignment 04" title="Open Hygiene Ledger">
        <p>See the condition. Report a mismatch. Keep every open issue visible.</p>
      </PageHeader>
      {state ? <Overview state={state} today={today} /> : <LoadingBlock />}
      <WhyItMatters />
    </>
  );
}

function Metric({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: ReactNode;
  detail: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card">
      <dt className="flex items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
        {label}
        <span className="text-teal [&_svg]:size-4.5">{icon}</span>
      </dt>
      <dd className="mt-3">
        <span className="font-serif text-4xl leading-none font-medium tabular-nums">{value}</span>
        <span className="mt-2 block text-sm text-muted-foreground">{detail}</span>
      </dd>
    </div>
  );
}

function Overview({ state, today }: { state: LedgerState; today: string }) {
  const sum = summarize(state, today);
  return (
    <>
      <section aria-labelledby="metrics-heading">
        <h2 id="metrics-heading" className="sr-only">
          Dashboard
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Metric
            label="Points green"
            value={
              <>
                {sum.green}
                <span className="text-2xl text-muted-foreground">/{state.points.length}</span>
              </>
            }
            detail={`${sum.amber} amber · ${sum.red} red`}
            icon={<CircleCheck aria-hidden />}
          />
          <Metric
            label="Open issues"
            value={sum.open}
            detail={`${sum.closed} closed and verified`}
            icon={<ClipboardList aria-hidden />}
          />
          <Metric
            label="To escalate"
            value={sum.escalated}
            detail="Open over 7 days"
            icon={<Flag aria-hidden />}
          />
          <Metric
            label="Rounds today"
            value={
              <>
                {sum.roundsDone}
                <span className="text-2xl text-muted-foreground">/{sum.roundsExpected}</span>
              </>
            }
            detail="07:30 and 15:00 checks"
            icon={<Timer aria-hidden />}
          />
        </dl>
      </section>

      <section aria-labelledby="cards-heading" className="mt-12">
        <h2 id="cards-heading" className="font-serif text-3xl font-medium tracking-tight">
          Today's hygiene cards
        </h2>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Six pilot points · Check rounds: 07:30 and 15:00 · Green = no observed issue, amber =
          attention needed, red = urgent issue.
        </p>
        <ul aria-label="Status key" className="mt-4 flex flex-wrap gap-2">
          {STATUSES.map((s) => (
            <li key={s}>
              <StatusBadge status={s} withMeaning />
            </li>
          ))}
        </ul>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {state.points.map((p, i) => {
            const openCount = state.items.filter((t) => !t.closed && t.p === i).length;
            return (
              <li key={p.name}>
                <article
                  aria-labelledby={`point-${i}`}
                  className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-5 pt-6 shadow-card"
                >
                  <span
                    aria-hidden
                    className={cn("absolute inset-x-0 top-0 h-1", STATUS_META[p.status].bar)}
                  />
                  <div className="flex items-start justify-between gap-3">
                    <StatusBadge status={p.status} />
                    <span className="font-mono text-xs text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}/06
                    </span>
                  </div>
                  <h3
                    id={`point-${i}`}
                    className="mt-4 font-serif text-2xl leading-tight font-medium"
                  >
                    {p.name}
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed">{p.note}</p>

                  <ul
                    aria-label="Today's check rounds"
                    className="mt-4 flex flex-wrap gap-2 text-xs"
                  >
                    {ROUNDS.map((r) => {
                      const done = findInspection(state, i, r, today);
                      return (
                        <li
                          key={r}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-medium",
                            done
                              ? "border-teal/30 bg-teal-soft text-teal"
                              : "border-dashed border-input text-muted-foreground",
                          )}
                        >
                          {done ? (
                            <CircleCheck aria-hidden className="size-3.5" />
                          ) : (
                            <CircleDashed aria-hidden className="size-3.5" />
                          )}
                          <span className="font-mono">{r}</span>{" "}
                          {done ? "checked" : "not yet recorded"}
                        </li>
                      );
                    })}
                  </ul>

                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    Recorded {formatDate(p.date)} · {p.round}
                    <br />
                    Cleaner role · demo record
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <span className="text-sm text-muted-foreground">
                        {openCount === 0
                          ? "No open issues"
                          : `${openCount} open issue${openCount === 1 ? "" : "s"}`}
                      </span>
                      <Link
                        to="/report"
                        search={{ point: i }}
                        aria-label={`Report mismatch at ${p.name}`}
                        className={buttonVariants({ variant: "secondary", size: "sm" })}
                      >
                        Report mismatch
                        <ArrowRight aria-hidden />
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function WhyItMatters() {
  return (
    <Panel aria-labelledby="why-heading" className="mt-12 bg-primary text-primary-foreground">
      <h2 id="why-heading" className="font-mono text-xs tracking-[0.18em] uppercase opacity-80">
        Why this matters
      </h2>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <p>
          <span className="block font-serif text-5xl leading-none font-medium">43.2%</span>
          <span className="mt-3 block leading-relaxed opacity-90">
            of 37 survey respondents prioritised hygiene-related facilities.
          </span>
        </p>
        <p>
          <span className="block font-serif text-5xl leading-none font-medium">51.4%</span>
          <span className="mt-3 block leading-relaxed opacity-90">
            said management rarely or never listens.
          </span>
        </p>
      </div>
      <p className="mt-6 border-t border-primary-foreground/20 pt-4 text-sm opacity-80">
        Source: Assignment 2.
      </p>
    </Panel>
  );
}