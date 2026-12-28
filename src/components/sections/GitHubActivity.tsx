import Link from "next/link";
import { ContributionGrid } from "./ContributionGrid";

type ContributionCell = {
  date: string;
  level: number;
  label: string;
};

const CONTRIBUTIONS_URL = "https://github.com/users/zyadnasr/contributions";

async function getContributions(): Promise<{ total: string; cells: ContributionCell[] } | null> {
  try {
    const response = await fetch(CONTRIBUTIONS_URL, {
      next: { revalidate: 3600 },
      headers: { "User-Agent": "zyadnasr-portfolio" },
    });

    if (!response.ok) return null;

    const html = await response.text();
    const total = html.match(/([\d,]+)\s+contributions\s+in the last year/i)?.[1];
    const cells = Array.from(
      html.matchAll(/<td(?=[^>]*class="[^"]*ContributionCalendar-day[^"]*")(?=[^>]*data-date="([^"]+)")(?=[^>]*data-level="(\d)")[^>]*>/g),
      (match) => {
        const level = Number(match[2]);
        const label = match[0].match(/aria-label="([^"]+)"/)?.[1];

        return {
          date: match[1],
          level,
          label: label ?? `${level === 0 ? "No contributions" : `Contribution level ${level}`} on ${match[1]}`,
        };
      }
    );

    if (!total || cells.length === 0) return null;
    return { total, cells };
  } catch {
    return null;
  }
}

const levelClass = [
  "github-activity__cell--0",
  "github-activity__cell--1",
  "github-activity__cell--2",
  "github-activity__cell--3",
  "github-activity__cell--4",
];

export async function GitHubActivity() {
  const activity = await getContributions();
  if (!activity) return null;

  return (
    <section id="activity" aria-labelledby="activity-heading" className="github-activity bg-[#F3F3EF] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-eyebrow">Open source activity</p>
            <h2 id="activity-heading" className="section-title section-title--compact mt-4">{activity.total} contributions in the last year.</h2>
          </div>
          <Link href="https://github.com/zyadnasr" target="_blank" rel="noopener noreferrer" className="text-sm text-[#0B0C0D] underline decoration-[#0B0C0D]/35 underline-offset-4 transition-colors hover:text-[var(--accent)]">
            GitHub / @zyadnasr ↗
          </Link>
        </div>

        <div className="mt-7 overflow-x-auto pb-2" aria-label="GitHub contribution calendar">
          <ContributionGrid cells={activity.cells} total={activity.total} levelClass={levelClass} />
        </div>

        <div className="mt-3 flex items-center justify-end gap-2 font-mono text-[10px] text-[#0B0C0D]/55">
          <span>Less</span>
          {levelClass.map((level) => <span key={level} className={`github-activity__cell ${level}`} aria-hidden="true" />)}
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
