import type { CaseCardData } from "@/components/case-card";

const sourceName = "165 打詐儀錶板";
const sourceUrl = "https://165dashboard.tw/city-case-summary";

export const popularCaseGroups: Record<string, CaseCardData[]> = {
  "芒果 賣貨便": [
    {
      id: "db806950-8302-4930-ad96-1042fe3cffd7",
      title: "動漫周邊匯款後不出貨",
      summary: "社群代購收款後遲不寄貨，還以運費等理由要求補款。",
      sourceName,
      sourceUrl,
      sourceDate: "2026-11-17",
    },
    {
      id: "88d18421-1b54-4067-b337-4d66ac6565b1",
      title: "應援小物假認證誘轉帳",
      summary: "賣家以宅配下單需實名認證為由，引導聯繫客服並用支付平台轉帳。",
      sourceName,
      sourceUrl,
      sourceDate: "2026-11-16",
    },
    {
      id: "89009966-1060-4ca6-bbe9-239ad697aede",
      title: "競選小物購物遭要求解凍",
      summary: "網購後被稱操作未完成，要求實名認證並反覆轉帳、掃碼付款。",
      sourceName,
      sourceUrl,
      sourceDate: "2026-11-12",
    },
  ],
  "應援小物 假客服": [
    {
      id: "64c2c8c4-8565-4fb1-a2bb-262b89d6ccc7",
      title: "應援品交易遇假客服",
      summary: "買家依指示進行實名認證，假客服要求轉帳驗證後失聯。",
      sourceName,
      sourceUrl,
      sourceDate: "2026-11-18",
    },
    {
      id: "20e51329-be0d-4c19-905b-ff5cfedf4e78",
      title: "應援品贈送假客服誘匯",
      summary: "網路索取應援品遭要求付運費，依假客服指示轉帳後又被索取帳號。",
      sourceName,
      sourceUrl,
      sourceDate: "2026-11-15",
    },
    {
      id: "918e7e37-77cd-4504-83e2-550d52fa14a9",
      title: "應援物贈送假客服詐騙",
      summary: "對方以贈送應援物為由誘導聯絡，假客服再以認證問題要求轉帳並持續索款。",
      sourceName,
      sourceUrl,
      sourceDate: "2026-11-12",
    },
  ],
};
