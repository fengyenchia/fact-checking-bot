import {
  IconInfoCircle,
  IconLink,
  IconMessage,
  IconScreenshot,
  IconUserCircle,
  IconChevronsRight,
  IconMessageCircleQuestion
} from "@tabler/icons-react";
import { QuickChatLoading } from "./quick-chat";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { checkLabels, type CheckKind, type WidgetInput } from "./types";

const checkOrder = ["url", "dialogue", "account", "chat"] as const;
const checkIcons = {
  url: IconLink,
  dialogue: IconScreenshot,
  account: IconUserCircle,
  chat: IconMessageCircleQuestion,
};
const actionFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const fieldStyle =
  "w-full rounded-widget border border-input bg-background px-4 py-2.5 text-widget-body placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring";
const menuLink = `mx-auto flex w-fit cursor-pointer items-center gap-1 rounded-widget text-widget-note underline underline-offset-4 active:bg-yellow3 active:text-black ${actionFocus}`;

export function CheckMenu({
  onSelect,
  onHelp,
}: {
  onSelect: (kind: CheckKind) => void;
  onHelp: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-0 w-full max-w-80 flex-1 flex-col gap-8 px-5 pt-6 text-center">
      <div
        role="region"
        aria-label="查證功能選單"
        tabIndex={0}
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none rounded-widget ${actionFocus}`}
      >
        <div className="w-full mx-auto flex flex-col gap-2.5">
          {checkOrder.map((kind) => {
            const Icon = checkIcons[kind];
            return (
              <button
                key={kind}
                type="button"
                className={
                  kind == "chat"
                    ? `flex btn btn-outline-black min-h-11 gap-1.5 px-2 text-base whitespace-nowrap min-[320px]:text-xl ${actionFocus}`
                    : `flex btn btn-yellow min-h-11 gap-1.5 px-2 text-base whitespace-nowrap min-[320px]:text-xl ${actionFocus}`
                    // ? `flex justify-between btn btn-outline-black min-h-11 pl-4 text-base whitespace-nowrap min-[320px]:text-xl ${actionFocus}`
                    // : `flex justify-between btn btn-yellow min-h-11 pl-4 text-base whitespace-nowrap min-[320px]:text-xl ${actionFocus}`
                }
                onClick={() => onSelect(kind)}
              >
                <Icon aria-hidden className="size-4.5 shrink-0" />
                {checkLabels[kind] === "連結查證"
                  ? "這個網址安全嗎？"
                  : checkLabels[kind] === "對話截圖"
                  ? "這段對話有問題嗎？"
                  : checkLabels[kind] === "帳號查證"
                  ? "這個賣家可信嗎？"
                  : checkLabels[kind] === "相關案例"
                  ? "我不知道該怎麼辦"
                  : checkLabels[kind]}
                  {/* <IconChevronsRight aria-hidden className="size-6 shrink-0" /> */}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className={`${menuLink} mt-4 mb-1 min-h-11`}
          onClick={onHelp}
        >
          <IconInfoCircle aria-hidden size={15} />
          使用說明
        </button>
      </div>
    </div>
  );
}

export function CheckGuide({ onHome }: { onHome: () => void }) {
  const [step, setStep] = useState(0);
  const reducedMotion = useReducedMotion();
  function closeGuide() {
    try { window.localStorage.setItem("widget-guide-seen", "1"); } catch { /* Storage may be unavailable. */ }
    onHome();
  }
  const pages = [
    {
      image: "/pictures/ui/button.png",
      title: "哈囉！我是星之助☆彡",
      body: (
        <>
          懷疑自己遇到詐騙了嗎？
          <br />
          放心交給我！
        </>
      ),
      disclosure: "星之助使用 AI 協助回答，結果僅供參考喔！",
    },
    {
      image: "/pictures/covers/url.png",
      title: checkLabels.url,
      body: (
        <>
          貼上可疑連結，
          <br />
          即可比對通報紀錄與資料庫，
          <br />
          確認連結安全性。
        </>
      ),
    },
    {
      image: "/pictures/covers/dialogue.png",
      title: checkLabels.dialogue,
      body: (
        <>
          選取可疑對話，
          <br />
          即可透過 AI 分析是否涉及常見
          <br />
          詐騙手法。
        </>
      ),
    },
    {
      image: "/pictures/covers/account.png",
      title: checkLabels.account,
      body: (
        <>
          輸入帳號 ID，
          <br />
          即可查詢官方通報紀錄
          <br />
          與被查詢次數。
        </>
      ),
    },
    {
      image: "/pictures/covers/chat.png",
      title: checkLabels.chat,
      body: (
        <>
          輸入關鍵字如
          <br />
          商品名稱、物流平台等，
          <br />
          查看類似案例。
        </>
      ),
    },
  ];
  const page = pages[step];
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={closeGuide}
      className="absolute inset-0 z-30 grid place-items-center rounded-widget bg-black/40 px-5"
      role="dialog"
      aria-modal="true"
      aria-label="使用說明"
    >
      <motion.div initial={reducedMotion ? false : { y: 12, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.22 }} onClick={(event) => event.stopPropagation()} className="flex w-full max-w-80 flex-col items-center rounded-widget border border-black bg-white px-5 py-6 text-center text-black shadow-xl">
        <div
          className="mb-6 flex w-full gap-1"
          aria-label={`第 ${step + 1} 步，共 5 步`}
        >
          {pages.map((_, index) => (
            <span
              key={index}
              className={`h-1 flex-1 rounded-full ${index <= step ? "bg-black2" : "bg-black4"}`}
            />
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}><motion.div key={step} initial={reducedMotion ? false : { opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.18 }} className="flex w-full flex-col items-center">
        <Image
          src={page.image}
          alt=""
          width={160}
          height={130}
          className="mb-5 h-32 w-40 object-contain"
        />
        <h2 className="text-widget-subtitle font-semibold">{page.title}</h2>
        <p className="mt-2 min-h-24 text-widget-body">{page.body}</p>
        {step === 0 && <p className="mb-3 text-sm leading-5 text-black3">{pages[0].disclosure}</p>}
        </motion.div></AnimatePresence>
        <div className="mt-3 flex w-full gap-2">
        {step > 0 && <button type="button" className="btn btn-black min-h-11 flex-1" onClick={() => setStep(step - 1)}>{step === 1 ? "<< 上一頁" : `<< ${step-1} / 4`}</button>}
        <button
          type="button"
          className="btn btn-black min-h-11 flex-1"
          onClick={() =>
            step === pages.length - 1 ? closeGuide() : setStep(step + 1)
          }
        >
          {step === 0
            ? "查看使用說明 >>"
            : step === pages.length - 1
              ? "馬上開始！"
              : `${step + 1} / 4 >>`}
        </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function CheckInput({
  kind,
  input,
  pending,
  compact = false,
  urlErrorId,
  onChange,
}: {
  kind: Exclude<CheckKind, "dialogue">;
  input: WidgetInput;
  pending: boolean;
  compact?: boolean;
  urlErrorId?: string;
  onChange: (value: string) => void;
}) {
  if (kind === "chat") {
    const value = input.text ?? "";
    const chatFieldStyle = `${fieldStyle} wrap-anywhere whitespace-pre-wrap`;

    return (
      <div className="relative min-w-0 flex-1">
        <div
          aria-hidden="true"
          className={`${chatFieldStyle} invisible overflow-hidden ${compact ? "max-h-24" : "max-h-[clamp(3rem,calc(100cqh-16rem),26rem)]"} ${pending && !compact ? "min-h-44" : ""}`}
        >
          {value}
          {"\u200b"}
        </div>
        <textarea
          rows={1}
          aria-label="快速對話問題"
          placeholder="輸入關鍵字如：交易商品、物流平台等"
          maxLength={1000}
          className={`${chatFieldStyle} absolute inset-0 h-full resize-none overflow-y-auto scrollbar-none`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={pending}
        />
        {pending && !compact && <QuickChatLoading />}
      </div>
    );
  }

  const isUrl = kind === "url";
  return (
    <input
      aria-label={isUrl ? "網址" : "Threads 帳號"}
      aria-invalid={isUrl && urlErrorId ? true : undefined}
      aria-describedby={isUrl ? urlErrorId : undefined}
      className={fieldStyle}
      value={isUrl ? (input.url ?? "") : (input.accountId ?? "")}
      onChange={(event) => onChange(event.target.value)}
      type="text"
      inputMode={isUrl ? "url" : "text"}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      maxLength={isUrl ? 1000 : 100}
      placeholder={isUrl ? "輸入連結..." : "輸入帳號 ID ..."}
      disabled={pending}
    />
  );
}
