import { deleteAccount, saveAccount } from "@/app/admin/data-actions"
import type { AccountRecord } from "@/lib/admin/data"
import { DeleteRecordDialog } from "./delete-record-dialog"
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
        <div className="mt-4 border-t pt-3">
          <DeleteRecordDialog
            itemLabel="帳號"
            description={`要將 @${entry.id} 從可疑帳號清單移除嗎？`}
            action={deleteAccount.bind(null, entry.id)}
          />
        </div>
      )}
    </section>
  )
}
