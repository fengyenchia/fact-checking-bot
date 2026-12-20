"use client";

import Image from "next/image";
import {
  IconAdjustmentsHorizontal,
  IconArrowUp,
  IconX,
} from "@tabler/icons-react";
import { createPortal } from "react-dom";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CaseCard, type CaseCardData } from "@/components/case-card";
import { popularCaseGroups } from "@/data/popular-cases";

const groups = [
  {
    title: "交易情境",
    items: [
      "對方提供不明連結或檔案格式",
      "對方聲稱賣貨便連結",
      "對方聲稱需要網銀認證",
      "對方要求提供銀行帳戶密碼",
    ],
  },
  {
    title: "交易商品",
    items: ["偶像明星周邊交易", "演唱會／運動賽事票券交易"],
  },
  { title: "物流平台", items: ["7-11賣貨便", "全家好賣家"] },
  { title: "社群平台", items: ["Threads", "Instagram", "Facebook社團"] },
] as const;
const hotQueries = ["芒果 賣貨便", "應援小物 假客服"];

export function CaseSearch({
  sessionKey,
  scriptVersion,
  overlayContainer,
  onResultChange,
}: {
  sessionKey: string;
  scriptVersion: string;
  overlayContainer: HTMLDivElement | null;
  onResultChange: (hasResult: boolean) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState<Record<string, string>>({});
  const [customEnabled, setCustomEnabled] = useState<Record<string, boolean>>(
    {},
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    query: string;
    cases: CaseCardData[];
    invalid: boolean;
  } | null>(null);
  const [error, setError] = useState("");
  const hotGroups = popularCaseGroups;

  function showPresetSearch(value: string) {
    setQuery(value);
    void search(value, true);
  }

  async function search(value: string, preset = false) {
    const next = value.trim();
    if (!next) {
      setError("請輸入或選擇關鍵字。");
      return;
    }
    setError("");
    setFiltersOpen(false);
    setLoading(true);
    try {
      const response = await fetch("/api/case-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: next,
          preset,
          sessionKey,
          submissionKey: crypto.randomUUID(),
          scriptVersion,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "案例搜尋暫時無法完成。");
      setResult({
        query: next,
        cases: body.cases ?? [],
        invalid: Boolean(body.invalid),
      });
      onResultChange(true);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "案例搜尋暫時無法完成。",
      );
    } finally {
      setLoading(false);
    }
  }

  const filterQuery = [
    ...selected,
    ...Object.entries(custom)
      .filter(([group]) => customEnabled[group])
      .map(([, value]) => value.trim())
      .filter(Boolean),
  ].join(" ");
  const tags =
    result?.query
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part.match(/.{1,8}/gu) ?? []) ?? [];
  const popularCases = Object.values(hotGroups)
    .flat()
    .filter(
      (caseItem, index, all) =>
        all.findIndex(({ id }) => id === caseItem.id) === index,
    )
    .slice(0, 3);
  const noMatches = Boolean(result && !result.invalid && result.cases.length === 0);
  const pageMotion = reducedMotion
    ? {
        initial: false as const,
        animate: {},
        exit: {},
        transition: { duration: 0 },
      }
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.22, ease: "easeOut" as const },
      };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden text-black">
      <AnimatePresence mode="wait" initial={false}>
        {loading ? (
          <motion.div
            key="loading"
            {...pageMotion}
            role="status"
            className="flex flex-1 flex-col items-center justify-around px-5 text-center"
          >
            <Image
              src="/pictures/ui/loading.png"
              alt=""
              width={220}
              height={220}
              loading="eager"
              unoptimized
              className="h-auto min-h-0 w-[55%] max-w-55 object-contain motion-safe:animate-spin motion-safe:animation-duration-[1.8s]"
            />
            <p className="text-widget-body">努力搜尋中...敬請稍後.....</p>
          </motion.div>
        ) : result ? (
          <motion.div
            key="result"
            {...pageMotion}
            className="flex min-h-0 flex-1 flex-col px-5 pt-8"
          >
            <div className="min-h-0 flex-1 overflow-y-auto">
              <h2 className="text-widget-title mb-5 text-center">
                {result.invalid ? (
                  <>
                    對方提供不明連結
                    <br />
                    或檔案格式
                  </>
                ) : noMatches ? (
                  "沒有相關案例"
                ) : (
                  tags.flatMap((parts, tagIndex) =>
                    parts.map((part, partIndex) => (
                      <span
                        key={`${tagIndex}-${partIndex}`}
                        className="block"
                      >
                        {partIndex === 0 ? "#" : ""}
                        {part}
                      </span>
                    )),
                  )
                )}
              </h2>
              <p className="mb-5 text-center text-widget-body">
                <span className="text-widget-subtitle result-title-mark result-title-mark-yellow px-3">
                  {result.invalid || noMatches ? "近期熱門案例" : "近期相關案例"}
                </span>
              </p>
              <div className="space-y-3 pb-4">
                {(result.invalid || noMatches ? popularCases : result.cases).map(
                  (item, index) => (
                    <motion.div
                      key={item.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.22,
                        delay: reducedMotion ? 0 : index * 0.06,
                      }}
                    >
                      <div className="mx-auto w-[85%] max-w-72">
                        <CaseCard
                          item={item}
                          compact
                        />
                      </div>
                    </motion.div>
                  ),
                )}
              </div>
              {noMatches && popularCases.length === 0 && <p className="pb-3 text-center text-widget-body">目前沒有案例，請稍後再試或調整關鍵字。</p>}
              {noMatches && popularCases.length > 0 && <p className="pb-3 text-center text-widget-body">可以參考以上近期熱門案例，或調整關鍵字重新搜尋。</p>}
            </div>
            <button
              type="button"
              className="btn btn-black mx-auto my-4 min-h-11 px-8"
              onClick={() => {
                setResult(null);
                onResultChange(false);
                setQuery("");
                setSelected([]);
                setCustom({});
              }}
            >
              重新搜尋
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="search"
            {...pageMotion}
            className="min-h-0 flex-1 overflow-y-auto px-5 pb-4"
          >
            <Image
              src="/pictures/covers/case.png"
              alt=""
              width={220}
              height={220}
              className="mx-auto my-4 h-48 w-auto object-contain"
            />
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void search(query);
              }}
              className="flex items-center rounded-full border border-black px-3 py-1"
            >
              <input
                aria-label="輸入案例關鍵字"
                placeholder="輸入關鍵字"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-w-0 flex-1 px-2 py-2 text-widget-body outline-none"
                maxLength={160}
              />
              <button
                type="submit"
                aria-label="搜尋案例"
                disabled={!query.trim()}
                className="grid size-9 shrink-0 place-items-center rounded-full bg-yellow2 disabled:opacity-40"
              >
                <IconArrowUp size={20} />
              </button>
            </form>
            <button
              type="button"
              className="mt-3 flex items-center gap-1 underline"
              onClick={() => setFiltersOpen(true)}
            >
              <IconAdjustmentsHorizontal size={20} />
              篩選案例
            </button>
            <p className="mt-2 border-b border-black2 pb-3 text-widget-note">
              依交易商品、物流平台、社群平台或交易情境搜尋
            </p>
            <h2 className="text-widget-title mt-5 mb-4">
              近期熱門案例搜尋
            </h2>
            {hotQueries.map((item) => (
              <section key={item} className="mb-5">
                <button
                  type="button"
                  className="mb-2 text-widget-body"
                  onClick={() => showPresetSearch(item)}
                >
                  #{item.replaceAll(" ", " #")}
                </button>
                {hotGroups[item]?.length ? (
                  <div className="flex gap-2 overflow-x-auto">
                    {hotGroups[item].slice(0, 3).map((card) => (
                      <div key={card.id} className="w-52 shrink-0">
                        <CaseCard item={card} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-widget-note">目前沒有對應案例</p>
                )}
              </section>
            ))}
            {error && (
              <p role="alert" className="text-orange">
                {error}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {overlayContainer &&
        createPortal(
          <AnimatePresence>
            {filtersOpen && (
              <motion.div
                key="filters"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.18 }}
                className="absolute inset-0 z-20 flex min-h-0 items-center justify-center bg-black/50 px-8 py-4"
                onClick={() => setFiltersOpen(false)}
              >
                <motion.div
                  initial={
                    reducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: reducedMotion ? 0 : 0.2 }}
                  role="dialog"
                  aria-modal="true"
                  aria-label="篩選案例"
                  className="flex h-full min-h-0 w-full max-w-80 max-h-112 flex-col overflow-hidden rounded-widget border border-black bg-white p-5"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="mb-2 flex shrink-0 justify-end">
                    <button
                      type="button"
                      aria-label="關閉篩選"
                      onClick={() => setFiltersOpen(false)}
                    >
                      <IconX size={20} />
                    </button>
                  </div>
                  <div className="min-h-0 overflow-y-auto">
                    {groups.map((group) => (
                      <fieldset key={group.title} className="mb-4">
                        <legend className="mb-2 flex w-full items-center gap-2 text-widget-body">
                          <span>{group.title}</span>
                          <span aria-hidden="true" className="h-px flex-1 bg-orange2" />
                        </legend>
                        {group.items.map((item) => (
                          <label
                            key={item}
                            className="pl-px mb-1 flex items-start gap-1 text-widget-note"
                          >
                            <input
                              type="checkbox"
                              className="mt-0.5 size-4 shrink-0 accent-black"
                              checked={selected.includes(item)}
                              onChange={(event) =>
                                setSelected((current) =>
                                  event.target.checked
                                    ? [...current, item]
                                    : current.filter((value) => value !== item),
                                )
                              }
                            />
                            {item}
                          </label>
                        ))}
                        <label className="pl-px flex items-center gap-1 text-widget-note">
                          <input
                            type="checkbox"
                            className="size-4 shrink-0 accent-black"
                            checked={Boolean(customEnabled[group.title])}
                            onChange={(event) =>
                              setCustomEnabled((current) => ({
                                ...current,
                                [group.title]: event.target.checked,
                              }))
                            }
                          />
                          <span>其他：</span>
                          <input
                            aria-label={`${group.title}其他關鍵字`}
                            value={custom[group.title] ?? ""}
                            disabled={!customEnabled[group.title]}
                            onChange={(event) =>
                              setCustom((current) => ({
                                ...current,
                                [group.title]: event.target.value,
                              }))
                            }
                            className="min-w-0 flex-1 border-b border-black3 text-widget-note outline-none disabled:opacity-40"
                          />
                        </label>
                      </fieldset>
                    ))}
                  </div>
                  <div className="mt-3 grid shrink-0 grid-cols-2 gap-2">
                    <button
                      type="button"
                      className="btn btn-black"
                      onClick={() => {
                        setSelected([]);
                        setCustom({});
                        setCustomEnabled({});
                      }}
                    >
                      清除
                    </button>
                    <button
                      type="button"
                      className="btn btn-yellow"
                      disabled={!filterQuery.trim()}
                      onClick={() => void search(filterQuery)}
                    >
                      送出
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          overlayContainer,
        )}
    </div>
  );
}
