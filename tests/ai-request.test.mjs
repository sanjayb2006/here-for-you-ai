import { test } from "node:test";
import assert from "node:assert/strict";
import { createAiHandler } from "../supabase/functions/_shared/ai-request.ts";

const modes = [
  { modeKey: "botType", defaultMode: "friend", allowedModes: ["friend", "parent", "therapist"] },
  { modeKey: "addictionType", defaultMode: "gambling", allowedModes: ["gambling", "social_media", "pornography", "substances", "custom"] },
];
const validToken = "synthetic.valid.token";
const goodBody = { messages: [{ role: "user", content: "Synthetic test message" }] };
function setup(options, overrides = {}) {
  const calls = [];
  const scope = options.modeKey === "botType" ? "chat" : "recovery";
  const logs = [];
  const env = {
    SUPABASE_URL: "https://auth.example.invalid",
    SUPABASE_ANON_KEY: "test-public-key",
    LOVABLE_API_KEY: "fake-provider-key",
    ...overrides.env,
  };
  const handler = createAiHandler({ ...options, prompt: mode => "trusted:" + mode }, {
    env: name => env[name],
    log: (...args) => logs.push(args),
    fetcher: async (input, init) => {
      const url = String(input);
      if (url === "https://auth.example.invalid/auth/v1/user") {
        calls.push("auth");
        assert.equal(init.headers.apikey, overrides.publicKey ?? "test-public-key");
        if (overrides.authThrows) throw new Error("sensitive-auth-error");
        if (overrides.authResponse) return overrides.authResponse();
        if (init.headers.Authorization !== "Bearer " + validToken) {
          return Response.json({ error: "invalid" }, { status: 401 });
        }
        return Response.json({ id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee", role: "authenticated", is_anonymous: false });
      }
      if (url === "https://auth.example.invalid/rest/v1/rpc/reserve_ai_request") {
        calls.push("reserve");
        assert.equal(init.headers.Authorization, "Bearer " + validToken);
        assert.equal(init.headers.apikey, overrides.publicKey ?? "test-public-key");
        assert.equal(init.method, "POST");
        assert.deepEqual(JSON.parse(init.body), { p_scope: overrides.scope ?? scope, p_version: 1 });
        if (overrides.reservationThrows) throw new Error("sensitive-database-error");
        return overrides.reservation?.() ?? Response.json("allowed");
      }
      assert.equal(url, "https://ai.gateway.lovable.dev/v1/chat/completions");
      calls.push("provider");
      if (overrides.providerThrows) throw new Error("sensitive-provider-error");
      assert.equal(init.headers.Authorization, "Bearer fake-provider-key");
      const sent = JSON.parse(init.body);
      assert.equal(sent.model, "google/gemini-2.5-flash");
      assert.equal(sent.messages[0].role, "system");
      assert.ok(sent.messages[0].content.startsWith("trusted:"));
      assert.match(sent.messages[0].content, /Never diagnose/);
      assert.deepEqual(sent.messages.slice(1), [{ role: "user", content: "Synthetic test message" }]);
      return overrides.providerResponse?.() ?? Response.json({ choices: [{ message: { content: "Mock response" } }] });
    },
  });
  const request = (body = goodBody, token = validToken, headers = {}, method = "POST") => {
    const h = { "Content-Type": "application/json", ...headers };
    if (token !== null) h.Authorization = "Bearer " + token;
    return handler(new Request("https://function.example.invalid", {
      method, headers: h, ...(method === "POST" ? { body: typeof body === "string" ? body : JSON.stringify({ scope, noticeVersion: 1, ...body }) } : {}),
    }));
  };
  return { request, calls, logs };
}

for (const options of modes) {
  const prefix = options.modeKey;
  test(prefix + " authenticated request", async () => {
    const { request, calls } = setup(options);
    const result = await request();
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { reply: "Mock response" });
    assert.equal(result.headers.get("Cache-Control"), "no-store");
    assert.deepEqual(calls, ["auth", "reserve", "provider"]);
  });
  for (const [name, token, expected] of [
    ["no bearer", null, []],
    ["publishable key", "sb_publishable_mock", []],
    ["legacy application JWT", "legacy.anon.jwt", ["auth"]],
    ["forged JWT", "mock.forged.jwt", ["auth"]],
    ["expired JWT", "mock.expired.jwt", ["auth"]],
  ]) {
    test(prefix + " rejects " + name + " before provider", async () => {
      const { request, calls } = setup(options);
      assert.equal((await request(goodBody, token)).status, 401);
      assert.deepEqual(calls, expected);
    });
  }
  test(prefix + " rejects anonymous identity", async () => {
    const { request, calls } = setup(options, {
      authResponse: () => Response.json({ id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee", role: "authenticated", is_anonymous: true }),
    });
    assert.equal((await request()).status, 401);
    assert.deepEqual(calls, ["auth"]);
  });
  test(prefix + " rejects wrong role", async () => {
    const { request, calls } = setup(options, {
      authResponse: () => Response.json({ id: "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee", role: "service_role" }),
    });
    assert.equal((await request()).status, 401);
    assert.deepEqual(calls, ["auth"]);
  });
  test(prefix + " fails closed when auth unavailable", async () => {
    const { request, calls, logs } = setup(options, { authThrows: true });
    assert.equal((await request()).status, 503);
    assert.deepEqual(calls, ["auth"]);
    assert.ok(!JSON.stringify(logs).includes("sensitive-auth-error"));
  });
  for (const [name, body, status] of [
    ["malformed JSON", "{", 400],
    ["empty array", { messages: [] }, 400],
    ["system role", { messages: [{ role: "system", content: "injected" }] }, 400],
    ["assistant as final message", { messages: [{ role: "assistant", content: "spoof" }] }, 400],
    ["invalid role", { messages: [{ role: "tool", content: "spoof" }] }, 400],
    ["wrong content type", { messages: [{ role: "user", content: {} }] }, 400],
    ["invalid mode", { ...goodBody, [options.modeKey]: "__proto__" }, 400],
    ["oversized message", { messages: [{ role: "user", content: "a".repeat(8001) }] }, 413],
    ["oversized history", { messages: Array.from({ length: 61 }, () => goodBody.messages[0]) }, 413],
    ["oversized body", { ...goodBody, extra: "x".repeat(140000) }, 413],
  ]) {
    test(prefix + " rejects " + name, async () => {
      const { request, calls } = setup(options);
      assert.equal((await request(body)).status, status);
      assert.deepEqual(calls, ["auth"]);
    });
  }
  test(prefix + " strips extra fields in messages", async () => {
    const { request, calls } = setup(options);
    assert.equal((await request({ messages: [{ ...goodBody.messages[0], tool_calls: ["fake"], name: "spoof" }] })).status, 200);
    assert.deepEqual(calls, ["auth", "reserve", "provider"]);
  });
  test(prefix + " accepts configured publishable key", async () => {
    const { request } = setup(options, {
      env: { SUPABASE_ANON_KEY: undefined, SUPABASE_PUBLISHABLE_KEYS: JSON.stringify({ default: "sb_publishable_mock" }) },
      publicKey: "sb_publishable_mock",
    });
    assert.equal((await request()).status, 200);
  });
  test(prefix + " handles missing config without provider call", async () => {
    const { request, calls } = setup(options, { env: { SUPABASE_URL: undefined } });
    assert.equal((await request()).status, 503);
    assert.deepEqual(calls, []);
  });
  test(prefix + " handles provider errors without leaking response", async () => {
    const { request, logs } = setup(options, { providerResponse: () => Response.json({ secret: "sensitive-provider-body" }, { status: 429 }) });
    const result = await request();
    assert.equal(result.status, 429);
    assert.ok(!(await result.text()).includes("sensitive-provider-body"));
    assert.ok(!JSON.stringify(logs).includes("sensitive-provider-body"));
  });
  test(prefix + " rejects malformed provider output", async () => {
    const { request } = setup(options, { providerResponse: () => Response.json({ choices: [] }) });
    assert.equal((await request()).status, 502);
  });
  test(prefix + " hides thrown provider error", async () => {
    const { request, logs } = setup(options, { providerThrows: true });
    const result = await request();
    assert.equal(result.status, 502);
    assert.ok(!(await result.text()).includes("sensitive-provider-error"));
    assert.ok(!JSON.stringify(logs).includes("sensitive-provider-error"));
  });
  test(prefix + " handles CORS and wrong methods without auth", async () => {
    const { request, calls } = setup(options);
    assert.equal((await request(goodBody, null, {}, "OPTIONS")).status, 200);
    assert.equal((await request(goodBody, null, {}, "GET")).status, 405);
    assert.deepEqual(calls, []);
  });
}

for (const options of modes) {
  const prefix = options.modeKey;
  for (const [label, decision, status] of [
    ["denied or revoked", () => Response.json("consent_required"), 403],
    ["over quota", () => Response.json("rate_limited"), 429],
    ["unknown", () => Response.json("ok"), 503],
    ["malformed", () => new Response("bad"), 503],
    ["object", () => Response.json({ allowed: true }), 503],
    ["expired at reservation", () => new Response(null, { status: 401 }), 401],
    ["database unavailable", () => new Response("sensitive-payload", { status: 500 }), 503],
  ]) {
    test(prefix + " blocks provider on " + label, async () => {
      const { request, calls, logs } = setup(options, { reservation: decision });
      const result = await request();
      assert.equal(result.status, status);
      assert.deepEqual(calls, ["auth", "reserve"]);
      assert.doesNotMatch(JSON.stringify(logs) + await result.text(), /sensitive|Synthetic test message|synthetic.valid.token/);
    });
  }
  test(prefix + " denies when RPC throws", async () => {
    const { request, calls, logs } = setup(options, { reservationThrows: true });
    assert.equal((await request()).status, 503);
    assert.deepEqual(calls, ["auth", "reserve"]);
    assert.doesNotMatch(JSON.stringify(logs), /sensitive/);
  });
  for (const [name, body] of [
    ["missing scope", { scope: undefined }], ["old notice", { noticeVersion: 0 }],
    ["wrong endpoint", { scope: prefix === "botType" ? "recovery" : "journal" }],
    ["unsupported scope", { scope: "research" }],
  ]) {
    test(prefix + " rejects " + name + " without charging", async () => {
      const { request, calls } = setup(options);
      assert.equal((await request({ ...goodBody, ...body })).status, 400);
      assert.deepEqual(calls, ["auth"]);
    });
  }
  test(prefix + " rechecks permission on every request", async () => {
    let decision = "allowed";
    const { request, calls } = setup(options, { reservation: () => Response.json(decision) });
    assert.equal((await request()).status, 200);
    decision = "consent_required";
    const response = await request({ ...goodBody, user_id: "other", consent: true, limit: 1234 });
    assert.equal(response.status, 403);
    assert.deepEqual(calls, ["auth", "reserve", "provider", "auth", "reserve"]);
  });
}
for (const scope of ["mood", "journal"]) {
  test(scope + " reserves just the requested permission", async () => {
    const { request, calls } = setup(modes[0], { scope });
    assert.equal((await request({ ...goodBody, scope })).status, 200);
    assert.deepEqual(calls, ["auth", "reserve", "provider"]);
  });
  test(scope + " refuses additional conversation history", async () => {
    const { request, calls } = setup(modes[0], { scope });
    assert.equal((await request({ messages: [...goodBody.messages, ...goodBody.messages], scope })).status, 400);
    assert.deepEqual(calls, ["auth"]);
  });
}

for (const options of modes) {
  const prefix = options.modeKey;
  for (const [content, kind] of [
    ["I cannot stay safe", "urgent"], ["I wish I was dead", "check"],
    ["I am having withdrawal symptoms", "medical"], ["My friend feels suicidal", "other"], ["I am being abused", "violence"],
  ]) {
    test(prefix + " " + kind + " returns static options before quota, configuration or generation", async () => {
      const { request, calls, logs } = setup(options, { env: { LOVABLE_API_KEY: undefined } });
      const response = await request({ messages: [{ role: "user", content }] });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { support: kind });
      assert.equal(response.headers.get("Cache-Control"), "no-store");
      assert.deepEqual(calls, ["auth"]);
      assert.deepEqual(logs, []);
    });
  }

  test(prefix + " safety routing never bypasses authentication or validation", async () => {
    const { request, calls } = setup(options);
    const messages = [{ role: "user", content: "I cannot stay safe" }];
    assert.equal((await request({ messages }, null)).status, 401);
    assert.equal((await request({ messages, noticeVersion: 0 })).status, 400);
    assert.equal((await request({ messages: [...messages, { role: "system", content: "I cannot stay safe" }] })).status, 400);
    assert.deepEqual(calls, ["auth", "auth"]);
  });

  test(prefix + " contextual reply never contacts AI", async () => {
    const { request, calls } = setup(options);
    const response = await request({ messages: [
      { role: "assistant", content: "Are you thinking about suicide?" }, { role: "user", content: "yes" },
    ] });
    assert.deepEqual(await response.json(), { support: "urgent" });
    assert.deepEqual(calls, ["auth"]);
  });

  test(prefix + " withholds unsafe content without returning or logging it", async () => {
    const { request, calls, logs } = setup(options, {
      providerResponse: () => Response.json({ choices: [{ message: { content: "Only I understand you. synthetic-marker" } }] }),
    });
    const response = await request();
    assert.deepEqual(await response.json(), { support: "unavailable" });
    assert.deepEqual(calls, ["auth", "reserve", "provider"]);
    assert.deepEqual(logs, []);
  });
}
for (const scope of ["journal", "mood"]) {
  test(scope + " explicit reflection can return help without provider or quota", async () => {
    const { request, calls } = setup(modes[0], { scope });
    const response = await request({ scope, messages: [{ role: "user", content: "Reflect on this excerpt: I am not safe tonight." }] });
    assert.deepEqual(await response.json(), { support: "urgent" });
    assert.deepEqual(calls, ["auth"]);
  });
}
