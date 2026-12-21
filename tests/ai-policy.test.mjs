import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseChoices, aiPayload, aiFailure, scopes } from "../src/lib/ai-policy.ts";
const source = path => readFileSync(new URL("../src/" + path, import.meta.url), "utf8");

test("all permissions default off and require boolean true", () => {
  const denied = { chat: false, journal: false, mood: false, recovery: false };
  assert.deepEqual(parseChoices({}), denied);
  assert.deepEqual(parseChoices({ chat: "true", recovery: 1, mood: {}, journal: null }), denied);
  assert.deepEqual(parseChoices({ journal: true }), { ...denied, journal: true });
  assert.throws(() => parseChoices(null));
});
for (const scope of scopes) {
  test(scope + " carries a versioned purpose without user or quota fields", () => {
    const messages = [{ role: "user", content: "Example" }];
    const mode = scope === "recovery" ? "gambling" : "friend";
    const body = aiPayload(scope, mode, messages);
    assert.deepEqual(body, { scope, noticeVersion: 1, messages,
      [scope === "recovery" ? "addictionType" : "botType"]: mode });
  });
}
test("distinguishes consent, session, length and quota errors", () => {
  assert.match(aiFailure(403), /Profile/);
  assert.match(aiFailure(401), /sign in/);
  assert.match(aiFailure(413), /long/);
  assert.match(aiFailure(429), /limit/);
});
for (const file of ["pages/Journal.tsx", "pages/MoodTracker.tsx", "components/recovery/DailyCheckin.tsx", "components/mood/MoodInsight.tsx"]) {
  test(file + " has no direct AI request on save or render", () => {
    assert.doesNotMatch(source(file), /functions\.invoke|requestAi\(|fetch\(/);
  });
}
test("requesting a reflection requires an explicit action", () => {
  const code = source("components/AskForReflection.tsx");
  assert.match(code, /onClick=\{ask\}/);
  assert.match(code, /<AiGate scope=\{scope\}>/);
  assert.doesNotMatch(code, /useEffect/);
});
test("urgent support does not auto-send a message", () => {
  const code = source("components/recovery/RecoveryChat.tsx");
  assert.doesNotMatch(code, /emergencyMsg|sendWithContent\(["']/);
  assert.match(source("pages/RecoveryProgram.tsx"), /WAH can’t dispatch help/);
});
