import { IconArrowUpRight } from "@tabler/icons-react";

export type CaseCardData = {
  id: string;
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  sourceDate?: string;
};

const dashboardCasesUrl = "https://165dashboard.tw/city-case-summary";
const dashboardOrigin = new URL(dashboardCasesUrl).origin;

function getDashboardUrl(sourceUrl: string) {
  try {
    const url = new URL(sourceUrl);
    if (url.origin === dashboardOrigin && !url.username && !url.password) return url.href;
  } catch {
    // Use the dashboard case list if there is no valid dashboard URL.
  }
  return dashboardCasesUrl;
}

export function CaseCard({
  item,
  compact = false,
}: {
  item: CaseCardData;
  compact?: boolean;
}) {
  return (
    <a
      href={getDashboardUrl(item.sourceUrl)}
      target="_blank"
      rel="noreferrer"
      className={`relative flex h-full ${compact ? "min-h-32 p-2.5" : "min-h-40 p-3"} flex-col rounded-widget border border-black3 bg-white text-black hover:bg-muted/40 active:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}
    >
      <h4
        className={`line-clamp-2 ${compact ? "min-h-7" : "min-h-12"} text-widget-subtitle text-center wrap-anywhere`}
      >
        {item.title}
      </h4>
      <p
        className={`${compact ? "line-clamp-2" : "line-clamp-3"} text-widget-note wrap-anywhere`}
        style={
          compact
            ? { maxWidth: "16em", marginInline: "auto", textAlign: "left" }
            : undefined
        }
      >
        {item.summary}
      </p>
      <span
        className={`mt-auto grid ${compact ? "size-7" : "size-8"} shrink-0 self-end place-items-center rounded-widget bg-yellow2`}
      >
        <IconArrowUpRight aria-hidden size={20} stroke={2} />
      </span>
      <span className="sr-only">在新分頁開啟 165 打詐儀錶板</span>
    </a>
  );
}

export function CaseCarousel({ cases, headingAlign = "center" }: {
  cases: CaseCardData[];
  headingAlign?: "left" | "center";
}) {
  if (!cases.length) return null;

  return (
    <section className="min-w-0 space-y-1.5">
      <h3 className={`text-widget-body font-medium ${headingAlign === "left" ? "text-left" : "text-center"}`}>查看其他案例：</h3>
      <div
        role="region"
        aria-label="相關案例，可橫向捲動"
        tabIndex={0}
        className="snap-x snap-proximity scroll-px-1 overflow-x-auto overscroll-x-contain p-1 outline-ring focus-visible:outline-2 scrollbar-none"
      >
        <ul className="flex gap-2.5">
          {cases.map((item) => (
            <li key={item.id} className="w-[72%] max-w-56 shrink-0 snap-start">
              <CaseCard item={item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
