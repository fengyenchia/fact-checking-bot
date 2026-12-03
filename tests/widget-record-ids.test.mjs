import assert from "node:assert/strict";
import { test } from "node:test";
import { loadTs } from "./helpers/load-server-module.mjs";

function harness({ connected = true } = {}) {
  const allocations = new Map();
  const next = { session: 10000, submission: 10000 };
  const records = new Map();
  let processCount = 0;
  const sql = async (chunks, ...params) => {
    const query = chunks.join("?").trim();
    if (query.startsWith("SELECT kind, id FROM widget_id_allocations")) {
      const [sessionKey, submissionKey] = params;
      return [
        { kind: "session", id: allocations.get(`session/${sessionKey}`) },
        { kind: "submission", id: allocations.get(`submission/${submissionKey}`) },
      ].filter(({ id }) => id);
    }
    if (query.startsWith("INSERT INTO widget_id_allocations")) {
      const [kind, requestKey, sequence] = params;
      assert.equal(sequence, `widget_${kind}_id_seq`);
      assert.match(query, /ON CONFLICT \(kind, request_key\) DO UPDATE/);
      const key = `${kind}/${requestKey}`;
      if (!allocations.has(key)) allocations.set(key, String(next[kind]++));
      return [{ id: allocations.get(key) }];
    }
    if (query.startsWith("SELECT 1 FROM widget_submissions")) {
      return records.has(params.join("/")) ? [{ exists: 1 }] : [];
    }
    const [sessionId, submissionId, , body] = params;
    const key = `${sessionId}/${submissionId}`;
    if (query.startsWith("INSERT INTO widget_submissions")) {
      if (records.has(key)) return [];
      records.set(key, { request: JSON.parse(body) });
      return [{ claim: "test-lease" }];
    }
    if (query.startsWith("SELECT response, request")) {
      const [body, sessionId, submissionId] = params;
      const record = records.get(`${sessionId}/${submissionId}`);
      return [{
        response: record.response,
        same_request: JSON.stringify(record.request) === body,
      }];
    }
    if (query.startsWith("UPDATE widget_submissions")) {
      const [response, sessionId, submissionId] = params;
      records.get(`${sessionId}/${submissionId}`).response = JSON.parse(response);
      return [{ response }];
    }
    assert.fail(query);
  };
  const ids = loadTs("lib/server/widget-record-ids.ts");
  const { POST } = loadTs("app/api/widget/route.ts", {
    "@neondatabase/serverless": { NeonDbError: Error },
    "next/server": { NextResponse: Response },
    "@/lib/server/database": { getDatabase: () => connected ? sql : null },
    "@/lib/server/widget-record-ids": ids,
    "@/lib/server/verification": {
      validateSubmission(raw) {
        const usesLegacyKeys = !raw.sessionKey && !raw.submissionKey;
        return {
          sessionKey: raw.sessionKey ?? raw.sessionId,
          submissionKey: raw.submissionKey ?? raw.submissionId,
          usesLegacyKeys,
          scriptVersion: "demo",
          url: raw.url,
          messageIds: [],
          selectedMessages: [],
        };
      },
      async processSubmission() {
        processCount++;
        return { results: {}, explanation: null, cases: [] };
      },
    },
  }, { TextDecoder });

  async function submit(data) {
    const response = await POST(new Request("https://example.invalid/api/widget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }));
    assert.equal(response.status, 200);
    return response.json();
  }

  return { submit, records, sql, ids, processed: () => processCount };
}

test("numeric records keep the same IDs on retry and separate two browsers", async () => {
  const app = harness();
  const input = { sessionKey: "session-key-one", submissionKey: "submission-key", url: "https://example.invalid/" };
  const first = await app.submit(input);
  const retry = await app.submit(input);
  const second = await app.submit({ ...input, submissionKey: "next-submission" });
  const otherBrowser = await app.submit({ ...input, sessionKey: "session-key-two" });

  assert.deepEqual(first.recordIds, { sessionId: "10000", submissionId: "10000" });
  assert.deepEqual(retry.recordIds, first.recordIds);
  assert.deepEqual(second.recordIds, { sessionId: "10000", submissionId: "10001" });
  assert.deepEqual(otherBrowser.recordIds, { sessionId: "10001", submissionId: "10002" });
  const stored = app.records.get("10000/10000").request;
  assert.equal(stored.sessionId, "10000");
  assert.equal(stored.submissionId, "10000");
  assert.ok(!("sessionKey" in stored) && !("submissionKey" in stored));
  assert.equal(app.processed(), 3);
});

test("concurrent allocations of the same keys return one pair of IDs", async () => {
  const { ids, sql } = harness();
  const [first, duplicate] = await Promise.all([
    ids.getWidgetRecordIds(sql, "session-key-one", "submission-key"),
    ids.getWidgetRecordIds(sql, "session-key-one", "submission-key"),
  ]);
  assert.equal(JSON.stringify(first), JSON.stringify(duplicate));
  assert.match(first.sessionId, /^[1-9]\d{4}$/);
  assert.match(first.submissionId, /^[1-9]\d{4}$/);
});

test("a retry of a saved legacy request still reads its original record", async () => {
  const app = harness();
  const input = {
    sessionId: "legacy-session-key",
    submissionId: "legacy-submission-key",
    scriptVersion: "demo",
    url: "https://example.invalid/",
    messageIds: [],
    selectedMessages: [],
  };
  app.records.set(`${input.sessionId}/${input.submissionId}`, {
    request: input,
    response: { results: {}, explanation: null, cases: [] },
  });
  const retried = await app.submit(input);
  assert.deepEqual(retried.recordIds, { sessionId: input.sessionId, submissionId: input.submissionId });
  assert.equal(app.records.size, 1);
  assert.equal(app.processed(), 0);
});

test("local preview still deduplicates retries without creating database IDs", async () => {
  const app = harness({ connected: false });
  const input = { sessionKey: "local-session-key", submissionKey: "local-submission-key", url: "https://example.invalid/" };
  assert.equal((await app.submit(input)).recordIds, undefined);
  assert.equal((await app.submit(input)).recordIds, undefined);
  assert.equal(app.processed(), 1);
  assert.equal(app.records.size, 0);
});
