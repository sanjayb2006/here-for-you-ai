import { SupportPanel } from "@/components/Support";
import { SupportRequired, type SupportKind } from "@/lib/support";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { AiGate } from "./AiPermissions";
import { requestAi, aiErrorText } from "@/lib/request-ai";

type Props = {
  scope: "journal" | "mood" | "recovery";
  mode: string;
  prompt: string;
  label: string;
};

// Mounting, saving, and granting permission never send entry content.
export function AskForReflection({ scope, mode, prompt, label }: Props) {
  const { user } = useAuth();
  const [support, setSupport] = useState<SupportKind | null>(null);
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const ask = async () => {
    if (!user || busy) return;
    setSupport(null);
    setBusy(true);
    setError("");
    try {
      setReply(await requestAi(user.id, scope, mode, [{ role: "user", content: prompt }]));
    } catch (e) {
      if (e instanceof SupportRequired) setSupport(e.kind);
      else setError(aiErrorText(e));
    } finally {
      setBusy(false);
    }
  };
  return <AiGate scope={scope}>
    <div className="space-y-2 text-sm" aria-live="polite">
      {reply ? <div><strong>AI reflection</strong><p className="whitespace-pre-wrap">{reply}</p></div> :
        <Button size="sm" variant="outline" className="h-auto whitespace-normal" onClick={ask} disabled={busy}>
          {busy ? "Requesting reflection…" : label}
        </Button>}
      {support && <SupportPanel kind={support} onChange={setSupport} />}
      {error && <p role="alert">{error}</p>}
    </div>
  </AiGate>;
}
