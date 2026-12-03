import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { loadTs } from "./helpers/load-server-module.mjs";

const { conversationDateKey, restoreConversationSession } = loadTs(
  "lib/conversation-session.ts",
  { "../data/scenarios/ticket": loadTs("data/scenarios/ticket.ts") },
  { crypto: { randomUUID } },
);
const beforeMidnight = new Date("2026-11-20T15:59:59Z");
const afterMidnight = new Date("2026-11-20T16:00:00Z");

test("Taiwan midnight starts a new test day, before UTC midnight", () => {
  assert.equal(conversationDateKey(beforeMidnight), "2026-11-20");
  assert.equal(conversationDateKey(afterMidnight), "2026-11-21");
});

test("same-day refresh preserves the session ID, chosen question and repeated follow-ups", () => {
  const saved = { id: randomUUID(), questionId: "meet", dateKey: "2026-11-20", followUps: ["好啊", "好呀", "好啊"] };
  const restored = restoreConversationSession(JSON.stringify(saved), beforeMidnight);
  assert.equal(JSON.stringify(restored), JSON.stringify(saved));
});

test("a previous session with an initial question can start the new follow-up loop", () => {
  const saved = { id: randomUUID(), questionId: "meet", dateKey: "2026-11-20" };
  const restored = restoreConversationSession(JSON.stringify(saved), beforeMidnight);
  assert.equal(restored.id, saved.id);
  assert.equal(restored.questionId, "meet");
  assert.deepEqual(Array.from(restored.followUps), []);
});

test("next-day entry resets progress and gets a different ID", () => {
  const saved = { id: randomUUID(), questionId: "meet", dateKey: "2026-11-20", followUps: ["好喔"] };
  const restored = restoreConversationSession(JSON.stringify(saved), afterMidnight);
  assert.notEqual(restored.id, saved.id);
  assert.equal(restored.questionId, null);
  assert.equal(restored.dateKey, "2026-11-21");
  assert.deepEqual(Array.from(restored.followUps), []);
});

test("refreshing the new day again preserves its new session", () => {
  const initial = restoreConversationSession(null, afterMidnight);
  const restored = restoreConversationSession(JSON.stringify(initial), new Date("2026-11-21T02:00:00Z"));
  assert.equal(restored.id, initial.id);
  assert.equal(restored.questionId, null);
});

test("a same-day session from the old script retains its ID and starts without a choice", () => {
  const id = randomUUID();
  const saved = { id, sentAt: beforeMidnight.getTime(), dateKey: "2026-11-20" };
  const restored = restoreConversationSession(JSON.stringify(saved), beforeMidnight);
  assert.equal(restored.id, id);
  assert.equal(restored.questionId, null);
});

test("legacy sessions without a date start fresh instead of reusing a multi-day ID", () => {
  const id = randomUUID();
  const restored = restoreConversationSession(JSON.stringify({ id, sentAt: beforeMidnight.getTime() }), afterMidnight);
  assert.notEqual(restored.id, id);
  assert.equal(restored.questionId, null);
});

test("missing or corrupt browser data does not prevent starting a session", () => {
  for (const raw of [null, "{broken", "null", "[]", "123", JSON.stringify({ id: "", questionId: null, dateKey: "2026-11-21" }), JSON.stringify({ id: randomUUID(), questionId: "unknown", dateKey: "2026-11-21" })]) {
    const restored = restoreConversationSession(raw, afterMidnight);
    assert.ok(restored.id);
    assert.equal(restored.questionId, null);
    assert.equal(restored.dateKey, "2026-11-21");
  }
});
