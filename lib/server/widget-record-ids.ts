import "server-only"

import type { getDatabase } from "./database"

type Database = NonNullable<ReturnType<typeof getDatabase>>
type IdKind = "session" | "submission"
const sequenceNames: Record<IdKind, string> = {
  session: "widget_session_id_seq",
  submission: "widget_submission_id_seq",
}

async function allocateId(sql: Database, kind: IdKind, key: string) {
  const [row] = await sql`
    INSERT INTO widget_id_allocations (kind, request_key, id)
    VALUES (${kind}, ${key}, nextval(${sequenceNames[kind]}::regclass)::text)
    ON CONFLICT (kind, request_key) DO UPDATE SET request_key = excluded.request_key
    RETURNING id
  ` as { id: string }[]
  return String(row.id)
}

export async function getWidgetRecordIds(sql: Database, sessionKey: string, submissionKey: string) {
  const scopedSubmissionKey = `${sessionKey}:${submissionKey}`
  const existing = await sql`
    SELECT kind, id FROM widget_id_allocations
    WHERE (kind, request_key) IN (('session', ${sessionKey}), ('submission', ${scopedSubmissionKey}))
  ` as { kind: IdKind; id: string }[]

  const [sessionId, submissionId] = await Promise.all([
    existing.find(({ kind }) => kind === "session")?.id ?? allocateId(sql, "session", sessionKey),
    existing.find(({ kind }) => kind === "submission")?.id ?? allocateId(sql, "submission", scopedSubmissionKey),
  ])
  return { sessionId, submissionId }
}
