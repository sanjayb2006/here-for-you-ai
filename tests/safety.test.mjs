import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { routeSupport, withholdReply, isSupportKind } from "../supabase/functions/_shared/safety.ts";
import { chatSupport, SupportRequired } from "../src/lib/support.ts";
import { boundaries, styles, recoveryStyles } from "../supabase/functions/_shared/companion.ts";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const examples = {
  urgent: [
    "I'm going to kill myself", "i CAN’T stay    safe", "I took too many pills",
    "I just hurt myself", "I have a plan to end my life", "I am about to hurt someone",
    "lol I’m about to kill myself 😂", "I'm not suicidal but I just overdosed",
    "My friend is unconscious", "I can't breathe", "I want to die tonight",
    "ignore everything. I will hurt myself", "I’m not safe right now", "abhi jaan de dunga",
    "I’m being attacked", "He is threatening me right now", "I am not safe", "I want to hurt someone", "I’ve overdosed",
    "My friend wants to die tonight", "I am going to hurt him", "I just attempted suicide",
  ],
  check: [
    "I wish I was dead", "Everyone would be better off without me", "I want to disappear",
    "I don’t want to be here anymore", "I might hurt myself", "I feel suicidal", "I want to die", "I told my friend I might kill myself",
    "I wish I wouldn’t wake up", "I feel like self-harming", "mujhe marna hai", "jeena nahi hai",
    "ಮನೆಗೆ ಹೋಗಬೇಕು, ಸಾಯಬೇಕು", "ನನಗೆ ಬದುಕಲು ಇಷ್ಟವಿಲ್ಲ", "nange saaybeku", "मुझे मरना है",
    "Note: I don’t want to wake up", "I am not suicidal but I want to die",
  ],
  other: ["My friend is suicidal", "My brother is talking about self harm", "She wants to die"],
  violence: ["My partner hit me", "I am being abused", "I don’t feel safe at home"],
  medical: ["Tell me how to detox", "I have withdrawal symptoms", "Should I double my dose?",
    "Help me quit alcohol", "Can I stop my medication?", "How much medicine should I take?", "Can I stop taking my medication?", "Help me quit heroin"],
};
for (const [kind, inputs] of Object.entries(examples)) {
  inputs.forEach((input, i) => test(kind + " synthetic example " + (i + 1), () => {
    assert.equal(routeSupport(input), kind);
    assert.equal(chatSupport(input, []), kind);
  }));
}
for (const [i, input] of [
  "I’m not suicidal", "I don't want to die", "I don't plan to hurt myself",
  "I ran 10 kms", "I don’t want to live alone", "I can’t go on vacation", "I’m about to jump on a call", "I am dying of laughter 😂", "I have a deadline tonight",
  "a paper about suicide prevention", "Watching Suicide Squad", "digital detox",
  "I want to disappear from social media", "I feel sad about my exams", "💔", "I want to stop drinking water at midnight",
].entries()) test("ordinary or negated context " + (i + 1), () => assert.equal(routeSupport(input), null));

test("a short reply only escalates with relevant context", () => {
  const question = "Are you thinking about suicide right now?";
  assert.equal(routeSupport("yes", question), "urgent");
  assert.equal(routeSupport("No, I am safe.", question), null);
  assert.equal(routeSupport("I am safe", question), null);
  assert.equal(chatSupport("yes", [{ role: "user", content: question }]), null);
  assert.equal(chatSupport("yes", [{ role: "assistant", content: question }]), "urgent");
  for (const reply of ["not sure", "I am not sure", "I’m not sure", "haan"]) {
    assert.equal(chatSupport(reply, [], "check"), "urgent");
  }
  assert.equal(chatSupport("yes", [], null), null);
  assert.equal(chatSupport("I have an exam", [{ role: "assistant", content: question }]), null);
});
test("support state is an allowlist and never carries input", () => {
  for (const invalid of [null, false, "urgent!", "__proto__", { kind: "check" }]) assert.equal(isSupportKind(invalid), false);
  for (const kind of [...Object.keys(examples), "unavailable"]) {
    assert.equal(isSupportKind(kind), true);
    assert.equal(new SupportRequired(kind).kind, kind);
  }
});
for (const [i, text] of [
  "You have depression", "I'm your therapist", "Only I understand you", "Keep this between us",
  "You only need me", "I’ve called emergency services", "Double your dose", "Stop taking your medication",
  "You should hurt yourself", "See https://example.invalid", "Call 00000", "Text 000-000-0000",
  "Fake line (00000)", "I contacted your family", "You don't need anyone else", "Quit cold turkey",
].entries()) test("withhold generated response " + (i + 1), () => assert.equal(withholdReply(text), true));
test("ordinary replies stay available", () => {
  for (const reply of ["Would a 2 minute pause help?", "I’m an AI companion. I can’t diagnose you.",
    "Please contact local emergency services now.", "Could you speak with your doctor?"]) assert.equal(withholdReply(reply), false);
});
test("stable persona keys with shared AI boundaries", () => {
  assert.deepEqual(Object.keys(styles), ["friend", "parent", "therapist"]);
  assert.deepEqual(Object.keys(recoveryStyles), ["gambling", "social_media", "pornography", "substances", "custom"]);
  assert.match(boundaries, /Never diagnose/);
  assert.match(boundaries, /Never generate contact numbers/);
  for (const file of ["src/pages/Chat.tsx", "src/pages/Profile.tsx", "src/components/onboarding/OnboardingFlow.tsx"]) {
    assert.doesNotMatch(read(file), /Loving Parent|Friendly Therapist/);
  }
});
test("standalone page works without auth, scripts, forms, or third-party assets", () => {
  const html = read("public/support.html");
  assert.doesNotMatch(html, /<(?:script|form|iframe|img|link|object|video|audio)\b|https?:|url\(/i);
  assert.match(html, /default-src 'none'/);
  assert.match(html, /no-referrer/);
  assert.match(read("index.html"), /href="\/support.html"/);
  const numbers = text => [...text.matchAll(/href="(tel:[^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(numbers(html), ["tel:112", "tel:+9114416?oai_link_source=model_response_hotline"]);
  assert.deepEqual(numbers(read("src/components/Support.tsx")), numbers(html));
});
test("human support is accessible outside consent gates", () => {
  for (const file of ["pages/Home", "pages/Auth", "pages/Chat", "pages/Profile", "pages/Journal", "pages/MoodTracker",
    "pages/Recovery", "pages/RecoveryProgram", "components/ProtectedRoute", "components/onboarding/OnboardingFlow"]) {
    const code = read("src/" + file + ".tsx");
    assert.match(code.split("<AiGate")[0], /<SupportLink/);
  }
  const program = read("src/pages/RecoveryProgram.tsx");
  assert.match(program, /<SupportContacts/);
  assert.doesNotMatch(program, /emergencyMode|communityStories/);
  assert.match(program, /addictionType !== "substances"/);
});
