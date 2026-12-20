import type { CaseCardData } from "@/components/case-card";

export const digiatReportUrl = "https://fraudbuster.digiat.org.tw/accessibility/";

export const checkLabels = {
  url: "連結查證",
  dialogue: "對話截圖",
  account: "帳號查證",
  case: "相關案例",
} as const;

export const checkImageUrls = {
  url: "/pictures/covers/url.png",
  dialogue: "/pictures/covers/dialogue.png",
  account: "/pictures/covers/account.png",
  case: "/pictures/covers/case.png",
} as const;

export type CheckKind = keyof typeof checkLabels;
export type SubmissionKind = Exclude<CheckKind, "case">;
export type DialogueRiskLevel = "high" | "potential" | "insufficient";
export const dialogueRiskLabels: Record<DialogueRiskLevel, string> = {
  high: "極高風險",
  potential: "潛在風險",
  insufficient: "線索不足",
};
export type CheckResult = {
  status: "completed" | "failed";
  verdict?: "risk" | "unknown" | "official" | "caution";
  highlights?: string[];
  urlAnalysisStatus?: "completed" | "unavailable" | "local";
  caseSelection?: {
    caseIds: string[];
    retrievalStatus: "completed" | "unavailable";
  };
  dialogueAssessment?: {
    riskLevel: DialogueRiskLevel;
    evidence: { messageIndex: number; quote: string; reason: string }[];
    caseIds: string[];
    retrievalStatus: "completed" | "unavailable";
  };
  summary: string;
  host?: string;
  domain?: string | null;
  subdomain?: string | null;
  sourceUrl?: string;
  urlEvidence?: "official-list" | "twnic" | "brand";
  sourceName?: string;
  accountDetails?: {
    lookupCount: number | null;
    caseStatus: string | null;
  };
};

export function urlResultLabel(result: CheckResult) {
  if (result.urlEvidence === "twnic") return "曾被通報";
  if (result.verdict === "official") return "暫無疑慮";
  if (result.verdict === "risk") return "存在疑慮";
  return "無法確定";
}

export const unknownUrlFallback = {
  highlight: "來源仍待確認",
  summary: "尚無法確認來源，請勿輸入付款資料。",
} as const;

export type WidgetInput = {
  messageIds?: string[];
  url?: string;
  accountId?: string;
};

export type WidgetResponse = {
  results: Partial<Record<CheckKind, CheckResult>>;
  cases: CaseCardData[];
  aiStatus?: "completed" | "unavailable" | "local";
  recordIds?: { sessionId: string; submissionId: string };
};

export type WidgetTurn = {
  submissionId: string;
  input: WidgetInput;
  response: WidgetResponse;
};
