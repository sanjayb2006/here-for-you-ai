import { routeSupport, type SupportKind } from "../../supabase/functions/_shared/safety.ts";
import type { ChatMessage } from "./ai-policy";

export type { SupportKind };
export { isSupportKind, withholdReply } from "../../supabase/functions/_shared/safety.ts";

export class SupportRequired extends Error {
  kind: SupportKind;
  constructor(kind: SupportKind) {
    super("Show support options");
    this.kind = kind;
  }
}

export function chatSupport(content: string, history: ChatMessage[], pending?: SupportKind | null) {
  const last = history[history.length - 1];
  const previous = pending === "check" ? "Are you thinking about suicide or in immediate danger?"
    : last?.role === "assistant" ? last.content : "";
  return routeSupport(content, previous);
}
