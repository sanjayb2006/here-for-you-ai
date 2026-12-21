import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { NOTICE_VERSION, parseChoices, scopes, type Scope } from "@/lib/ai-policy";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const details = {
  chat: ["AI chat", "Send messages and recent conversation history for replies. WAH saves chat messages unless a local safety check stops the message before sending."],
  recovery: ["Recovery AI", "Share recovery chats, check-ins or a habit description when you ask for help. WAH saves chats and custom plans. A local safety check may stop a submission before saving."],
  journal: ["Journal reflections", "Share the first 500 characters of an entry only when you request a reflection."],
  mood: ["Mood reflections", "Share your mood and optional note only when you request a reflection."],
};
const disclosure = "WAH uses Google Gemini through Lovable. AI can make mistakes and cannot provide emergency care. Turn it off in Profile to stop new requests. This won't erase saved data or cancel requests already accepted.";

function useChoices() {
  const { user } = useAuth();
  const client = useQueryClient();
  const [saving, setSaving] = useState(false);
  const queryKey = ["ai-permissions", NOTICE_VERSION, user?.id];
  const query = useQuery({
    queryKey, enabled: !!user, retry: false, gcTime: 0,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("ai_choices", {});
      if (error) throw error;
      return parseChoices(data);
    },
  });

  const change = async (scope: Scope, enabled: boolean) => {
    if (!user || saving) return;
    setSaving(true);
    try {
      await client.cancelQueries({ queryKey });
      const { data, error } = await supabase.rpc("set_ai_choice", {
        p_scope: scope, p_enabled: enabled, p_version: NOTICE_VERSION,
      });
      if (error || data !== enabled) throw new Error();
      await client.invalidateQueries({ queryKey });
      toast.success(details[scope][0] + (enabled ? " enabled" : " disabled"));
    } catch {
      toast.error("Could not confirm your choice. Check your connection and try again.");
      await client.invalidateQueries({ queryKey });
    } finally {
      setSaving(false);
    }
  };
  return { query, saving, change };
}

function Unavailable({ retry }: { retry: () => void }) {
  return <div className="p-3 text-sm" role="status">
    Couldn’t check AI permissions. Other tools still work.
    <Button size="sm" variant="link" onClick={retry}>Retry</Button>
  </div>;
}

export function AiGate({ scope, children }: { scope: Scope; children: ReactNode }) {
  const { query, saving, change } = useChoices();
  if (query.isError) return <Unavailable retry={() => query.refetch()} />;
  if (!query.data) return <p className="p-3 text-sm" role="status">Checking AI permissions…</p>;
  if (query.data[scope]) return <>{children}</>;
  return <section className="mx-auto w-full max-w-lg space-y-2 rounded-xl border bg-card p-4 text-sm">
    <h3 className="font-semibold">{details[scope][0]} is off</h3>
    <p>{details[scope][1]}</p>
    <p className="text-xs leading-relaxed text-muted-foreground">{disclosure}</p>
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm" disabled={saving} onClick={() => change(scope, true)}>
        {saving ? "Saving…" : "Allow " + details[scope][0]}
      </Button>
      <Link className="underline underline-offset-4" to="/profile">Manage choices</Link>
    </div>
  </section>;
}

export function AiSettings() {
  const { query, saving, change } = useChoices();
  return <section id="ai-settings" className="rounded-xl border border-border/50 bg-card/70 p-5 space-y-4">
    <h2 className="font-semibold">AI and privacy</h2>
    <p className="text-sm text-muted-foreground">{disclosure}</p>
    <p className="text-sm">You can save journal entries, moods and check-ins without AI. These choices don’t give WAH permission to train models or create long-term memories.</p>
    {query.isError ? <Unavailable retry={() => query.refetch()} /> : !query.data ?
      <p role="status">Loading choices…</p> : scopes.map(scope => (
        <div key={scope} className="flex items-start gap-4 border-t pt-3">
          <div className="flex-1">
            <label className="font-medium text-sm" htmlFor={"ai-" + scope}>{details[scope][0]}</label>
            <p id={"ai-info-" + scope} className="text-xs leading-relaxed text-muted-foreground">{details[scope][1]}</p>
          </div>
          <Switch id={"ai-" + scope} aria-describedby={"ai-info-" + scope}
            checked={query.data[scope]} disabled={saving} onCheckedChange={v => change(scope, v)} />
        </div>
      ))}
  </section>;
}
