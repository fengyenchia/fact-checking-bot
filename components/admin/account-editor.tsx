import { deleteAccount, saveAccount } from "@/app/admin/data-actions"
import type { AccountRecord } from "@/lib/admin/data"
import { TextField } from "./fields"
import { AdminForm } from "./form"

export function AccountEditor({ entry }: { entry?: AccountRecord }) {
  return (
    <section className="rounded-xl border p-4 sm:p-5">
      <h2 className="mb-4 text-lg font-semibold">{entry ? "編輯帳號" : "新增帳號"}</h2>
      <AdminForm action={saveAccount.bind(null, entry?.id ?? null)}>
        <TextField name="id" label="Threads 帳號 ID" required maxLength={60} spellCheck={false} autoCapitalize="none" defaultValue={entry?.id ?? ""} />
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField name="caseStatus" label="案件狀態" required maxLength={80} placeholder="例如 正在核實" defaultValue={entry?.case_status ?? ""} />
          <TextField name="lookupCount" label="查詢人數" required type="number" min={0} max={2147483647} step={1} defaultValue={entry?.lookup_count ?? ""} />
        </div>
        <TextField name="sourceUrl" label="資料連結" type="url" required maxLength={2048} defaultValue={entry?.source_url ?? ""} />
      </AdminForm>
      {entry && (
        <details className="mt-4 border-t pt-3">
          <summary className="min-h-11 w-fit cursor-pointer py-3 text-sm font-medium text-destructive">
            刪除帳號
          </summary>
          <p className="mb-3 text-sm">確定要將 @{entry.id} 從可疑帳號清單刪除嗎？</p>
          <AdminForm action={deleteAccount.bind(null, entry.id)} label="確認刪除" pendingLabel="刪除中…" inline />
        </details>
      )}
    </section>
  )
}
