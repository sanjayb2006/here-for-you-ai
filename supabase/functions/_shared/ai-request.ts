import { routeSupport, withholdReply } from "./safety.ts";
import { boundaries } from "./companion.ts";

// Shared, dependency-free request boundary for the two WAH AI endpoints.
type Message = { role: "user" | "assistant"; content: string };
type Env = (name: string) => string | undefined;
type Options = {
  modeKey: "botType" | "addictionType";
  defaultMode: string;
  allowedModes: readonly string[];
  prompt: (mode: string) => string;
};
type Dependencies = { env: Env; fetcher?: typeof fetch; log?: (event: string, status?: number) => void };

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const MAX_BODY = 128 * 1024;
const MAX_MESSAGES = 60;
const MAX_MESSAGE = 8000;
const MAX_CONTEXT = 48000;
const MAX_REPLY = 16000;

class RequestError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const json = (body: object, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function getPublicKey(env: Env): string | undefined {
  const keys = env("SUPABASE_PUBLISHABLE_KEYS");
  if (keys) {
    try {
      const parsed: unknown = JSON.parse(keys);
      if (isRecord(parsed)) {
        const key = Object.values(parsed).find(v => typeof v === "string" && v.startsWith("sb_publishable_"));
        if (typeof key === "string") return key;
      }
    } catch {
      // Legacy project configuration may still be present.
    }
  }
  return env("SUPABASE_ANON_KEY");
}

async function verifyUser(req: Request, env: Env, fetcher: typeof fetch) {
  // Accept an actual bearer JWT shape only. Signature, expiry, and identity are
  // checked by the project's Auth service, not by decoding untrusted claims.
  const token = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/i
    .exec(req.headers.get("Authorization") ?? "")?.[1];
  if (!token || token.length > 8192) {
    throw new RequestError(401, "Please sign in to continue.");
  }
  const url = env("SUPABASE_URL");
  const key = getPublicKey(env);
  if (!url || !key) throw new RequestError(503, "Authentication is temporarily unavailable.");
  let result: Response;
  try {
    // This is the same authenticated user endpoint used by Supabase auth.getUser(jwt).
    result = await fetcher(new URL("/auth/v1/user", url), {
      headers: { Authorization: "Bearer " + token, apikey: key },
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
  } catch {
    throw new RequestError(503, "Authentication is temporarily unavailable.");
  }
  if ([400, 401, 403, 422].includes(result.status)) {
    throw new RequestError(401, "Please sign in to continue.");
  }
  if (!result.ok) throw new RequestError(503, "Authentication is temporarily unavailable.");
  const user: unknown = await result.json().catch(() => null);
  if (!isRecord(user) || typeof user.id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id) ||
      user.role !== "authenticated" || user.is_anonymous === true) {
    throw new RequestError(401, "Please sign in to continue.");
  }
  return { id: user.id, token, url, key };
}

// Always send the same verified user token to PostgREST. The DB derives auth.uid()
// and serializes consent and quota admission. Never put user content in this RPC.
async function reserve(
  identity: Awaited<ReturnType<typeof verifyUser>>,
  scope: string,
  fetcher: typeof fetch,
) {
  const unavailable = new RequestError(503, "AI permissions are temporarily unavailable.");
  let result: Response;
  try {
    result = await fetcher(new URL("/rest/v1/rpc/reserve_ai_request", identity.url), {
      method: "POST",
      headers: {
        Authorization: "Bearer " + identity.token, apikey: identity.key, "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_scope: scope, p_version: 1 }),
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
  } catch {
    throw unavailable;
  }
  if (result.status === 401) throw new RequestError(401, "Please sign in to continue.");
  if (!result.ok) throw unavailable;
  const decision: unknown = await result.json().catch(() => null);
  if (decision === "consent_required") throw new RequestError(403, "AI permission required.");
  if (decision === "rate_limited") throw new RequestError(429, "AI request limit reached.");
  if (decision !== "allowed") throw unavailable;
}

async function readBody(req: Request): Promise<unknown> {
  if (req.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new RequestError(415, "Expected a JSON request.");
  }
  if (Number(req.headers.get("Content-Length")) > MAX_BODY) {
    throw new RequestError(413, "This conversation is too long. Please start a new chat.");
  }
  const reader = req.body?.getReader();
  if (!reader) throw new RequestError(400, "Invalid request.");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY) {
        await reader.cancel().catch(() => {});
        throw new RequestError(413, "This conversation is too long. Please start a new chat.");
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    return JSON.parse(body);
  } catch (error) {
    if (error instanceof RequestError) throw error;
    throw new RequestError(400, "Invalid JSON request.");
  } finally {
    reader.releaseLock();
  }
}

function validate(body: unknown, options: Options) {
  if (!isRecord(body)) throw new RequestError(400, "Invalid request.");
  const mode = body[options.modeKey] === undefined ? options.defaultMode : body[options.modeKey];
  if (typeof mode !== "string" || !options.allowedModes.includes(mode)) {
    throw new RequestError(400, "Invalid conversation mode.");
  }
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    throw new RequestError(400, "At least one message is required.");
  }
  if (body.messages.length > MAX_MESSAGES) throw new RequestError(413, "This conversation is too long. Please start a new chat.");
  let total = 0;
  const messages: Message[] = body.messages.map((item: unknown) => {
    if (!isRecord(item) || (item.role !== "user" && item.role !== "assistant") ||
        typeof item.content !== "string" || !item.content.trim()) {
      throw new RequestError(400, "Invalid conversation message.");
    }
    total += item.content.length;
    if (item.content.length > MAX_MESSAGE || total > MAX_CONTEXT) {
      throw new RequestError(413, "This conversation is too long. Please start a new chat.");
    }
    // Only allow these two fields; client data cannot introduce privileged roles or tool calls.
    return { role: item.role, content: item.content };
  });
  if (messages[messages.length - 1].role !== "user") {
    throw new RequestError(400, "The final message must be from the user.");
  }
  const scope = body.scope;
  const permitted = options.modeKey === "botType" ? ["chat", "mood", "journal"] : ["recovery"];
  if (typeof scope !== "string" || !permitted.includes(scope) || body.noticeVersion !== 1) {
    throw new RequestError(400, "Please refresh WAH to review AI permissions.");
  }
  if ((scope === "journal" || scope === "mood") && messages.length !== 1) {
    throw new RequestError(400, "Reflections require a single message.");
  }
  return { messages, mode, scope };
}

function extractReply(value: unknown): string {
  if (isRecord(value) && Array.isArray(value.choices) && isRecord(value.choices[0])) {
    const message = value.choices[0].message;
    if (isRecord(message) && typeof message.content === "string" && message.content.trim() &&
        message.content.length <= MAX_REPLY) return message.content;
  }
  throw new RequestError(502, "I'm having trouble connecting right now. Please try again.");
}

export function createAiHandler(options: Options, dependencies: Dependencies) {
  const fetcher = dependencies.fetcher ?? fetch;
  const log = dependencies.log ?? (() => {});
  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
    try {
      // Fail closed before reading user content or accessing the provider.
      const identity = await verifyUser(req, dependencies.env, fetcher);
      const { messages, mode, scope } = validate(await readBody(req), options);
      // Static help has no AI content, quota reservation or provider dependency.
      const previous = messages[messages.length - 2];
      const support = routeSupport(messages[messages.length - 1].content,
        previous?.role === "assistant" ? previous.content : "");
      if (support) return json({ support });
      const apiKey = dependencies.env("LOVABLE_API_KEY");
      if (!apiKey) throw new RequestError(503, "AI support is temporarily unavailable.");
      await reserve(identity, scope, fetcher);
      const response = await fetcher("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [{ role: "system", content: options.prompt(mode) + "\n" + boundaries }, ...messages],
        }),
        signal: AbortSignal.timeout(45000),
        redirect: "error",
      });
      if (!response.ok) {
        log("provider_error", response.status);
        if (response.body) await response.body.cancel().catch(() => {});
        if (response.status === 429) return json({ error: "I'm a bit overwhelmed right now. Please try again in a moment." }, 429);
        if (response.status === 402) return json({ error: "AI support is temporarily unavailable." }, 402);
        throw new RequestError(502, "I'm having trouble connecting right now. Please try again.");
      }
      const reply = extractReply(await response.json().catch(() => null));
      if (withholdReply(reply)) return json({ support: "unavailable" });
      return json({ reply });
    } catch (error) {
      // Never log the token, request/response body, user identity, or upstream error text.
      const status = error instanceof RequestError ? error.status : 502;
      log("request_failed", status);
      return json({ error: error instanceof RequestError ? error.message : "I'm having trouble connecting right now. Please try again." }, status);
    }
  };
}
