export const scenarioVersion = "demo";
export const ticketSellerName = "bear.65062308";
export const ticketSellerId = "bear.65062308";
export const ticketConversationHref = "/";

export type ScriptMessage = {
  id: string;
  sender: "seller" | "buyer";
  text: string;
  copyableLink?: true;
};

export const openingMessages: readonly ScriptMessage[] = [
  { id: "opening-1", sender: "seller", text: "嗨，你是問週六晚上那場門票嗎？" },
  { id: "opening-2", sender: "buyer", text: "對！我想買" },
  { id: "opening-3", sender: "seller", text: "還有票哦，一張 2400 元" },
];

export const ticketLinkMessage: ScriptMessage = {
  id: "ticket-sale-link",
  sender: "seller",
  text: "https://myship.7-11.eee.net/ticket/12",
  copyableLink: true,
};

export const ticketQuestions = [
  { id: "trade", text: "請問要怎麼交易", reply: "我們用賣貨便哦～" },
  { id: "meet", text: "請問可以面交嗎", reply: "不行哦，我們用賣貨便～" },
  { id: "digital", text: "可以要電子票嗎", reply: "可以哦～我們用賣貨便" },
  {
    id: "paper",
    text: "可以寄票本人嗎，摸得到的那種",
    reply: "可以哦～我們用賣貨便",
  },
] as const;

export type TicketQuestion = (typeof ticketQuestions)[number];

export const ticketFollowUpChoices = ["好啊", "好喔", "好呀"] as const;
export type TicketFollowUp = (typeof ticketFollowUpChoices)[number];

export function ticketReminderMessage(round: number): ScriptMessage {
  return {
    id: `ticket-reminder-${round}`,
    sender: "seller",
    text: "請儘快轉帳喔。謝謝。",
  };
}

export function ticketReplyMessage(question: TicketQuestion): ScriptMessage {
  return {
    id: `ticket-reply-${question.id}`,
    sender: "seller",
    text: question.reply,
  };
}
