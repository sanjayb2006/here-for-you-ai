import { chatSupport, SupportRequired, isSupportKind, withholdReply } from "./support";
import { supabase } from "@/integrations/supabase/client";
import { aiFailure, aiPayload, type Scope, type ChatMessage } from "./ai-policy";

class AiFailure extends Error {}
export const aiErrorText = (error: unknown) => error instanceof AiFailure ? error.message : aiFailure();

export async function requestAi(userId: string, scope: Scope, mode: string, messages: ChatMessage[]) {
  const last = messages[messages.length - 1];
  if (last?.role === "user") {
    const kind = chatSupport(last.content, messages.slice(0, -1));
    if (kind) throw new SupportRequired(kind);
  }
  const { data: { session } } = await supabase.auth.getSession();
  if (!session || session.user.id !== userId) throw new AiFailure(aiFailure(401));
  const { data, error } = await supabase.functions.invoke(scope === "recovery" ? "recovery-chat" : "wah-chat", {
    headers: { Authorization: "Bearer " + session.access_token },
    body: aiPayload(scope, mode, messages),
  });
  if (error) throw new AiFailure(aiFailure(error.context?.status));
  if (isSupportKind(data?.support)) throw new SupportRequired(data.support);
  if (typeof data?.reply !== "string" || !data.reply.trim()) throw new AiFailure(aiFailure());
  if (withholdReply(data.reply)) throw new SupportRequired("unavailable");
  return data.reply as string;
}
