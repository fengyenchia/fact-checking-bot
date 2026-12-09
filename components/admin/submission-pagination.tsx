import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import Link from "next/link";
import { Fragment } from "react";
import { buttonVariants } from "@/components/ui/button";

function PageStep({ direction, href }: { direction: "prev" | "next"; href?: string }) {
  const previous = direction === "prev";
  const label = previous ? "上一頁" : "下一頁";
  const Icon = previous ? IconChevronLeft : IconChevronRight;
  const content = (
    <>
      <Icon aria-hidden="true" className={previous ? undefined : "order-last"} />
      <span>{label}</span>
    </>
  );

  const className = buttonVariants({ variant: "outline", className: "min-h-11 px-3" });
  return href ? (
    <Link href={href} rel={direction} prefetch={false} className={className}>
      {content}
    </Link>
  ) : (
    <button type="button" disabled className={className}>
      {content}
    </button>
  );
}

export function SubmissionPagination({
  page,
  totalPages,
  session,
}: {
  page: number;
  totalPages: number;
  session: string;
}) {
  if (totalPages <= 1) return null;

  function pageHref(target: number) {
    const query = new URLSearchParams({ page: String(target) });
    if (session) query.set("session", session);
    return `/admin?${query}#test-records`;
  }

  const pages = totalPages <= 7
    ? Array.from({ length: totalPages }, (_, index) => index + 1)
    : [...new Set([1, page - 1, page, page + 1, totalPages])]
        .filter((number) => number >= 1 && number <= totalPages)
        .sort((first, second) => first - second);

  return (
    <nav aria-label={`測試場次分頁，共 ${totalPages} 頁`} className="flex flex-wrap items-center justify-center gap-2 border-t pt-4 sm:justify-end">
      <PageStep direction="prev" href={page > 1 ? pageHref(page - 1) : undefined} />
      <div className="flex flex-wrap items-center justify-center gap-1">
        {pages.map((number, index) => (
          <Fragment key={number}>
            {index > 0 && number - pages[index - 1] > 1 && <span aria-hidden="true" className="w-6 text-center text-muted-foreground">…</span>}
            {number === page ? (
              <span aria-current="page" aria-label={`第 ${number} 頁`} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-primary px-2 text-sm font-semibold text-primary-foreground tabular-nums">
                {number}
              </span>
            ) : (
              <Link href={pageHref(number)} prefetch={false} aria-label={`第 ${number} 頁`} className={buttonVariants({ variant: "ghost", className: "min-h-11 min-w-11 px-2 tabular-nums" })}>
                {number}
              </Link>
            )}
          </Fragment>
        ))}
      </div>
      <PageStep direction="next" href={page < totalPages ? pageHref(page + 1) : undefined} />
    </nav>
  );
}
