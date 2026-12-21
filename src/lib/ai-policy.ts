export const NOTICE_VERSION = 1;
export const scopes = ["chat", "recovery", "journal", "mood"] as const;
export type Scope = typeof scopes[number];
export type Choices = Record<Scope, boolean>;

export function parseChoices(value: unknown): Choices {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid permissions");
  const row = value as Record<string, unknown>;
  return { chat: row.chat === true, recovery: row.recovery === true,
    journal: row.journal === true, mood: row.mood === true };
}

export type ChatMessage = { role: "assistant" | "user"; content: string };
export function aiPayload(scope: Scope, mode: string, messages: ChatMessage[]) {
  const key = scope === "recovery" ? "addictionType" : "botType";
  return { scope, noticeVersion: NOTICE_VERSION, [key]: mode, messages };
}

export function aiFailure(status?: number) {
  switch (status) {
    case 401: return "Please sign in again to use AI.";
    case 403: return "AI is off for this feature. Review your choices in Profile.";
    case 413: return "This request is too long. Shorten the message or start a new chat.";
    case 429: return "AI usage limit reached. Try again later. Your other tools are still available.";
    default: return "AI is unavailable right now. Please try again later.";
  }
}
