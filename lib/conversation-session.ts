import { ticketFollowUpChoices, ticketQuestions, type TicketFollowUp, type TicketQuestion } from "../data/scenarios/ticket"

export type ConversationSession = {
  id: string;
  questionId: TicketQuestion["id"] | null;
  dateKey: string;
  followUps: TicketFollowUp[];
};

// A test day follows Taiwan's calendar, independently of the device time zone.
export function conversationDateKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((value) => value.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function restoreConversationSession(
  raw: string | null,
  now: Date = new Date(),
): ConversationSession {
  const dateKey = conversationDateKey(now);
  try {
    const saved: unknown = raw ? JSON.parse(raw) : null;
    if (
      saved && typeof saved === "object" &&
      "id" in saved && typeof saved.id === "string" && saved.id.length > 0 &&
      "dateKey" in saved && saved.dateKey === dateKey
    ) {
      const savedQuestionId = "questionId" in saved ? saved.questionId : null;
      const question = ticketQuestions.find(({ id }) => id === savedQuestionId);
      const followUps = question && "followUps" in saved && Array.isArray(saved.followUps)
        ? saved.followUps.filter((choice: unknown): choice is TicketFollowUp =>
            ticketFollowUpChoices.some((text) => text === choice),
          )
        : [];
      return { id: saved.id, questionId: question?.id ?? null, dateKey, followUps };
    }
  } catch {
    // Malformed or legacy storage must not carry progress into a new test day.
  }
  return { id: crypto.randomUUID(), questionId: null, dateKey, followUps: [] };
}
