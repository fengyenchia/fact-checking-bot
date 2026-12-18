import { CaseCarousel } from "@/components/case-card";
import { OtherCheckActions, type FollowUpCheck } from "./check-result-layout";

import { dialogueRiskLabels, type WidgetTurn } from "./types";
import { ReportLinkDialog } from "./report-link-dialog";

export function DialogueCheckResult({ turn, onCheck }: { turn: WidgetTurn; onCheck: (kind: FollowUpCheck) => void }) {
  const { results, cases } = turn.response;
  const result = results.dialogue;
  if (!result) return null;

  const assessment = result.dialogueAssessment;
  if (!assessment) {
    return (
      <section aria-label="對話截圖結果" className="mx-auto w-full max-w-96 space-y-3 px-5 pt-10 pb-3 text-center">
        <h2 className="text-widget-title">請重新評估</h2>
        <p role="status" className="text-widget-body">這是先前的評估紀錄，請重新選取訊息，以目前內容進行 AI 評估。</p>
      </section>
    );
  }

  const hasRisk = assessment.riskLevel !== "insufficient";
  const highlights = result.highlights?.length ? result.highlights : [result.summary];

  return (
    <section aria-label="對話截圖結果" className="mx-auto w-full max-w-96 space-y-3 px-5 pt-10 pb-3 sm:pt-8">
      <div role="status" className="space-y-1.5 text-center">
        <p className="text-widget-body">此對話</p>
        <h2 className="text-widget-warning">
          <span className={`result-title-mark ${assessment.riskLevel === "insufficient" ? "result-title-mark-yellow" : "result-title-mark-orange"}`}>
            {dialogueRiskLabels[assessment.riskLevel]}
          </span>
        </h2>
        <p className={`text-widget-body ${hasRisk ? "font-semibold text-orange" : ""}`}>
          {hasRisk ? result.summary : "線索不足不代表交易安全，請補充相關訊息。"}
        </p>
      </div>
      <ul aria-label="評估重點" className="space-y-2">
        {highlights.map((highlight) => (
          <li key={highlight} className="rounded-widget bg-black5 px-4 py-2.5 text-widget-body text-black">
            {highlight}
          </li>
        ))}
      </ul>
      {hasRisk ? (
        <div className="space-y-2 text-center">
          <p className="text-widget-body">上述對話可能包含詐騙行為。<br />是否進行通報？</p>
          <ReportLinkDialog className="btn btn-orange min-h-11 focus-visible:outline-2 focus-visible:outline-ring" />
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-center text-widget-body">建議先停止交易，利用以下機制再次查證，或是前往通報喔！</p>
          <OtherCheckActions onCheck={onCheck} />
        </div>
      )}
      <CaseCarousel cases={cases} />
    </section>
  );
}
