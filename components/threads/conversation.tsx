"use client";

import Link from "next/link";
import { Popover } from "@base-ui/react/popover";
import {
  IconChevronLeft,
  IconDotsCircleHorizontal,
  IconPlus,
} from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { ChatbotWidget } from "@/components/chatbot/chatbot-widget";
import {
  conversationDateKey,
  restoreConversationSession,
  type ConversationSession,
} from "@/lib/conversation-session";
import {
  openingMessages,
  scenarioVersion,
  ticketFollowUpChoices,
  ticketLinkMessage,
  ticketQuestions,
  ticketReminderMessage,
  ticketReplyMessage,
  ticketSellerId,
  ticketSellerName,
  type ScriptMessage,
  type TicketFollowUp,
  type TicketQuestion,
} from "@/data/scenarios/ticket";
import { Avatar } from "./avatar";
import { ConversationMessage } from "./conversation-message";

const storageKey = `threads-scenario:${scenarioVersion}`;
const replyDelayMs = 1000;

function restoreSession(now: Date): ConversationSession {
  try {
    return restoreConversationSession(localStorage.getItem(storageKey), now);
  } catch {
    // The mock conversation can run without browser storage.
  }
  return restoreConversationSession(null, now);
}

function rememberSession(session: ConversationSession) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(session));
  } catch {
    // The current session still works until navigation.
  }
}

export function Conversation() {
  const [session, setSession] = useState<ConversationSession | null>(null);
  const [waitingForReply, setWaitingForReply] = useState(false);
  const [dialogueSelecting, setDialogueSelecting] = useState(false);
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([]);
  const messageArea = useRef<HTMLDivElement>(null);
  const latestMessage = useRef<HTMLDivElement>(null);
  const question = ticketQuestions.find(({ id }) => id === session?.questionId);
  const followUpCount = session?.followUps.length ?? 0;

  useEffect(() => {
    let activeDay: string | null = null;
    function syncSession() {
      if (document.visibilityState === "hidden") return;
      const now = new Date();
      const today = conversationDateKey(now);
      if (today === activeDay) return;
      const initial = restoreSession(now);
      rememberSession(initial);
      activeDay = today;
      setDialogueSelecting(false);
      setSelectedMessageIds([]);
      setWaitingForReply(false);
      setSession(initial);
    }
    const handle = window.setTimeout(syncSession, 0);
    document.addEventListener("visibilitychange", syncSession);
    window.addEventListener("focus", syncSession);
    return () => {
      window.clearTimeout(handle);
      document.removeEventListener("visibilitychange", syncSession);
      window.removeEventListener("focus", syncSession);
    };
  }, []);

  useEffect(() => {
    if (!waitingForReply) return;
    const timeout = window.setTimeout(() => setWaitingForReply(false), replyDelayMs);
    return () => window.clearTimeout(timeout);
  }, [waitingForReply]);

  useEffect(() => {
    if (question && !dialogueSelecting) latestMessage.current?.scrollIntoView({ block: "end" });
  }, [question, followUpCount, waitingForReply, dialogueSelecting]);

  function queueReply(next: ConversationSession) {
    rememberSession(next);
    setWaitingForReply(true);
    setSession(next);
  }

  function sendQuestion(choice: TicketQuestion) {
    if (!session || question || waitingForReply) return;
    queueReply({ ...session, questionId: choice.id });
  }

  function sendFollowUp(choice: TicketFollowUp) {
    if (!session || !question || waitingForReply) return;
    queueReply({ ...session, followUps: [...session.followUps, choice] });
  }

  function resetQuestion() {
    if (!session || session.questionId === null) return;
    const next = { ...session, questionId: null, followUps: [] };
    rememberSession(next);
    setWaitingForReply(false);
    setSelectedMessageIds([]);
    setSession(next);
    messageArea.current?.scrollTo({ top: 0, behavior: "instant" });
  }

  const messages: ScriptMessage[] = [...openingMessages];
  if (question && session) {
    messages.push({ id: `ticket-question-${question.id}`, sender: "buyer", text: question.text }, ticketLinkMessage);
    if (!waitingForReply || followUpCount > 0) messages.push(ticketReplyMessage(question));
    session.followUps.forEach((text, index) => {
      const round = index + 1;
      messages.push({ id: `ticket-follow-up-${round}`, sender: "buyer", text });
      if (!waitingForReply || round < followUpCount) messages.push(ticketReminderMessage(round));
    });
  }
  const sellerMessages = messages.filter(({ sender }) => sender === "seller");
  const options = question
    ? ticketFollowUpChoices.map((text) => ({ text, select: () => sendFollowUp(text) }))
    : ticketQuestions.map((choice) => ({ text: choice.text, select: () => sendQuestion(choice) }));

  return (
    <main className="relative flex h-full min-h-0 flex-col">
      {dialogueSelecting && <div aria-hidden="true" className="fixed inset-0 z-30 bg-black/40" />}
      <header inert={dialogueSelecting} className="flex shrink-0 items-center gap-2 border-b border-neutral-200 px-2 pt-[env(safe-area-inset-top)] sm:px-4">
        <Link
          href="/messages"
          aria-label="返回訊息列表"
          className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-neutral-100"
        >
          <IconChevronLeft className="size-5" />
        </Link>
        <Avatar className="size-9" />
        <div className="mr-auto min-w-0 py-2">
          <h1 className="truncate text-[15px] font-semibold">{ticketSellerName}</h1>
          <p className="truncate text-xs text-neutral-500">@{ticketSellerId}</p>
        </div>
        <Popover.Root>
          <Popover.Trigger
            type="button"
            aria-label="更多聊天室操作"
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <IconDotsCircleHorizontal aria-hidden className="size-5" />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner side="bottom" align="end" sideOffset={6} className="z-45">
              <Popover.Popup aria-label="聊天室操作" className="min-w-28 rounded-xl border border-neutral-200 bg-white p-1 shadow-lg">
                <Popover.Close
                  type="button"
                  disabled={!question}
                  onClick={resetQuestion}
                  className="min-h-11 w-full rounded-lg px-4 text-left text-sm enabled:cursor-pointer enabled:hover:bg-neutral-100 disabled:text-neutral-400 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Reset
                </Popover.Close>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </header>
      <div ref={messageArea} className={`min-h-0 flex-1 px-3.5 sm:px-5 ${dialogueSelecting ? "relative z-40 flex flex-col py-3" : "overflow-y-auto overscroll-y-contain pb-24"}`}>
        {!dialogueSelecting && (
          <div className="py-7 text-center">
            <Avatar className="mx-auto mb-2 size-16" />
            <p className="text-[18px] font-semibold">{ticketSellerName}</p>
            <p className="text-sm text-neutral-500">@{ticketSellerId}</p>
          </div>
        )}
        <ol
          className={`space-y-2.5 ${dialogueSelecting ? "min-h-0 overflow-y-auto overscroll-y-contain rounded-widget bg-white p-3" : ""}`}
          aria-label="對話訊息"
          aria-describedby={dialogueSelecting ? "dialogue-selection-hint" : undefined}
          aria-live={dialogueSelecting ? "off" : "polite"}
        >
          {messages.map((message) => (
            <ConversationMessage
              key={message.id}
              message={message}
              selecting={dialogueSelecting}
              selected={selectedMessageIds.includes(message.id)}
              toggle={() =>
                setSelectedMessageIds((current) =>
                  current.includes(message.id)
                    ? current.filter((id) => id !== message.id)
                    : [...current, message.id],
                )
              }
            />
          ))}
        </ol>
        <div ref={latestMessage} aria-hidden="true" />
        {dialogueSelecting && (
          <p id="dialogue-selection-hint" className="widget-font text-widget-body mt-2 shrink-0 self-center rounded-widget bg-yellow3 px-4 py-1 text-black">
            點選以選取對話
          </p>
        )}
      </div>
      <div className={dialogueSelecting ? "hidden" : "flex shrink-0 items-center gap-2 bg-white px-3 py-2 sm:px-5"}>
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-400"
        >
          <IconPlus className="size-5" />
        </span>
        <Popover.Root>
          <Popover.Trigger
            type="button"
            disabled={!session || waitingForReply}
            aria-label={question ? "訊息：選擇回覆" : "訊息：選擇提問"}
            className="h-11 w-full min-w-0 cursor-pointer rounded-full bg-neutral-100 px-4 text-left text-[15px] text-neutral-500 disabled:cursor-default focus-visible:outline-2 focus-visible:outline-ring"
          >
            訊息……
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner side="top" align="end" sideOffset={8} className="z-45 w-[min(22rem,calc(100vw_-_2rem))]">
              <Popover.Popup
                aria-label={question ? "選擇一則回覆" : "選擇一個問題"}
                className="group/questions grid max-h-[var(--available-height)] gap-1.5 overflow-y-auto rounded-widget border border-neutral-200 bg-white p-2 shadow-lg motion-safe:transition-[opacity,translate] motion-safe:duration-150 motion-safe:ease-out motion-safe:data-[starting-style]:translate-y-1 motion-safe:data-[starting-style]:opacity-0 motion-safe:data-[ending-style]:translate-y-1 motion-safe:data-[ending-style]:opacity-0"
              >
                {options.map(({ text, select }) => (
                  <Popover.Close
                    key={text}
                    type="button"
                    disabled={waitingForReply}
                    className="min-h-11 cursor-pointer rounded-widget bg-neutral-100 px-4 py-2 text-left text-[15px] leading-snug text-neutral-900 hover:bg-neutral-200 active:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-ring motion-safe:transition-[opacity,translate] motion-safe:duration-180 motion-safe:ease-out motion-safe:group-data-[starting-style]/questions:translate-y-2 motion-safe:group-data-[starting-style]/questions:opacity-0 motion-safe:nth-last-2:delay-30 motion-safe:nth-last-3:delay-60 motion-safe:nth-last-4:delay-90"
                    onClick={select}
                  >
                    {text}
                  </Popover.Close>
                ))}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </div>
      {session && (
        <ChatbotWidget
          key={session.id}
          sessionKey={session.id}
          scriptVersion={scenarioVersion}
          messages={sellerMessages}
          prefilledInputs={{
            url: ticketLinkMessage.text,
            accountId: ticketSellerId,
          }}
          dialogueSelecting={dialogueSelecting}
          onDialogueSelectingChange={setDialogueSelecting}
          selectedMessageIds={selectedMessageIds}
          onSelectedMessageIdsChange={setSelectedMessageIds}
        />
      )}
    </main>
  );
}
