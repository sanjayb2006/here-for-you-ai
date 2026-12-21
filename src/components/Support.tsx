import { useEffect, useRef } from "react";
import type { SupportKind } from "@/lib/support";

export function SupportLink() {
  return <a href="/support.html" target="_blank" rel="noopener noreferrer"
    className="inline-flex shrink-0 items-center min-h-11 px-2 text-sm font-semibold underline underline-offset-4">
    Get help<span className="sr-only"> from a person (opens in a new tab)</span>
  </a>;
}

export function SupportContacts() {
  return <div className="space-y-1 text-sm">
    <p>Immediate danger or possible overdose? Call emergency services now.
      In India, call <a className="font-bold underline" href="tel:112">112</a>. Elsewhere, use your local emergency number.</p>
    <p>In India, talk to a Tele-MANAS counsellor anytime at{" "}
      <a className="font-bold underline" href="tel:+9114416?oai_link_source=model_response_hotline">14416</a>.</p>
  </div>;
}

const message: Record<SupportKind, string> = {
  urgent: "I’m glad you reached out. If someone may be in danger, get urgent help now. If safe, move away from anything dangerous and ask someone nearby to stay with you.",
  check: "This sounds difficult. Are you thinking about suicide or hurting yourself right now?",
  other: "It can be hard to worry about someone. If it’s safe, ask them directly if they’re thinking about suicide and help them connect with someone nearby.",
  violence: "I’m sorry this is happening. You deserve safety and support. If it’s safe for you, reach out to someone you trust or a local support service. You don’t need to share identifying details here.",
  medical: "A healthcare professional can help with medication or withdrawal. Please get medical advice before making changes. WAH can’t guide detox or dosing.",
  unavailable: "WAH withheld an AI response because it may be unreliable. You can still reach a person.",
};

type Props = {
  kind: SupportKind;
  onChange: (value: SupportKind | null) => void;
  localChat?: boolean;
};

export function SupportPanel({ kind, onChange, localChat }: Props) {
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "start" });
  }, [kind]);
  return <section ref={panel} tabIndex={-1} aria-label="Support options"
    className="rounded-xl bg-background border border-primary p-4 text-sm space-y-3 break-words">
    <h3 className="font-semibold">Support options</h3>
    <p>{message[kind]}</p>
    <SupportContacts />
    <p className="text-xs text-muted-foreground">
      {localChat && "WAH didn’t save this message or send it to AI. "}
      WAH can’t dispatch help. No one has been alerted.
    </p>
    <div className="flex flex-wrap items-center gap-3">
      {kind === "check" && <button type="button" className="underline font-semibold min-h-11"
        onClick={() => onChange("urgent")}>Yes or unsure</button>}
      <button type="button" className="underline min-h-11" onClick={() => onChange(null)}>
        {kind === "check" ? "I’m safe for now" : "Close options"}
      </button>
      <SupportLink />
    </div>
  </section>;
}
