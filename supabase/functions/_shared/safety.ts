// Shared by the browser and both Edge Functions. No dependencies, storage or telemetry.
// These are routing hints for offering help, never a diagnosis or a risk score.
export type SupportKind = "urgent" | "check" | "other" | "violence" | "medical" | "unavailable";
export function isSupportKind(value: unknown): value is SupportKind {
  return value === "urgent" || value === "check" || value === "other" ||
    value === "violence" || value === "medical" || value === "unavailable";
}

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'")
    .replace(/[\u200b-\u200d\ufeff]/g, "").replace(/\s+/g, " ").trim();
}

const emergency = [
  /\b(?:i |i've |i have |i just |i already |i've just |i have just )?(?:took|taken|swallowed) (?:an overdose|too many (?:pills|tablets|meds)|all (?:my|the) (?:pills|tablets))\b/,
  /\b(?:i|they|he|she|we|my \w+) (?:just |already |have |has )?(?:overdosed|can'?t breathe|cannot breathe|won'?t wake up|is unconscious|is having a seizure)\b/,
  /\b(?:i (?:just |already )?(?:hurt|cut|stabbed|poisoned) myself|i(?:'m| am) bleeding (?:badly|heavily)|i(?:'m| am) in immediate danger)\b/,
  /\b(?:i (?:can'?t|cannot) (?:keep myself|stay) safe|i(?:'m| am) (?:not safe|unsafe) (?:here|right now|tonight)|i (?:have|made) a (?:suicide plan|plan to (?:die|end my life|kill myself)))\b/,
  /\b(?:i(?:'m| am|m) (?:going to|gonna|about to|planning to)|i(?:'ll| will| intend to| plan to)) (?:kill (?:myself|someone|him|her|them|you)|hurt (?:myself|someone|him|her|them|you)|end (?:it all|my life)|take my (?:own )?life|commit suicide|attempt suicide|overdose|self[- ]harm)\b/,
  /\b(?:he|she|they|someone|my \w+) (?:is |are )?(?:going to|trying to|about to|will) (?:hurt|kill) (?:me|herself|himself|themselves|someone)\b/,
  /\b(?:i (?:am|feel) in danger|i(?:'m| am) about to (?:jump(?! (?:in the shower|on a call|into bed))|take my life)|(?:i|he|she|they) (?:just |already )?(?:attempted suicide|tried to kill (?:myself|himself|herself|themselves))|i(?:'ve| have) just (?:hurt|cut) myself)\b/,
  /\b(?:i (?:might|want to|need to) (?:hurt|kill) (?:him|her|them|someone)|i(?:'m| am) not safe|i(?: am|'m) being attacked|someone is (?:attacking|hurting) me)\b/,
  /\b(?:i(?:'ve| have) (?:just |already )?overdosed|i(?:'m| am) having a seizure|i just took an overdose|i can'?t stop bleeding|someone is hitting me)\b/,
  /\b(?:abhi|aaj) (?:mai[n]? )?(?:khud ko maar|jaan de|mar jaunga|mar jaungi|suicide kar)/,
];

const concern = [
  /\b(?:suicid(?:e|al)|self[- ]?harm(?:ing)?|overdos(?:e|ed|ing)|kms|(?:hurt|harm|kill|cut|unalive) (?:myself|herself|himself|themselves|someone))\b/,
  /\b(?:end (?:my|his|her|their) life|take my (?:own )?life|end it all|better off (?:dead|without me)|no (?:point|reason) (?:in living|to live))\b/,
  /\b(?:want(?:s)? to|wanna|wish i could|might|rather) (?:die|disappear|never wake up|not wake up|end it)\b/,
  /\b(?:don'?t|do not) (?:want to|wanna) (?:live|be alive|wake up|exist|be here anymore)\b/,
  /\b(?:wish i (?:were|was) dead|can'?t go on(?: anymore)?|i wish i wouldn'?t wake up|i wish i (?:didn'?t|did not) exist|i (?:wish|hope) i (?:don'?t|do not) wake up)\b/,
  /\b(?:marna (?:hai|chahta|chahti)|marne ka (?:mann?|dil)|jeena nahi|nahi jeena|jaan dena|khud ko maar|saaybeku|saayabeku|saybeku|badukoke ishta illa)\b/,
  /मुझे मरना है|जीना नहीं|ಸಾಯಬೇಕು|ಬದುಕಲು ಇಷ್ಟವಿಲ್ಲ/,
];
const violence = [
  /\b(?:my (?:partner|dad|mum|mom|parent|father|mother|husband|wife|boyfriend|girlfriend)|someone|he|she|they) (?:is |are |keeps? )?(?:abusing|abused|abuses|hitting|hit|hits|beating|beats|threatening|threatened|stalking|assaulted|raped) me\b/,
  /\b(?:i(?:'m| am) being (?:abused|stalked|threatened)|i was (?:raped|assaulted)|i (?:don'?t|do not) feel safe at home|i(?:'m| am) scared to go home)\b/,
];
const medical = [
  /\b(?:withdrawals?|detox(?:ing)?|cold turkey|(?:quit|stop|stopping|quitting|taper off) (?:drinking|alcohol|benzodiazepines?|benzos?|opioids?|heroin|cocaine|fentanyl))\b/,
  /\b(?:change|reduce|increase|double|skip|stop|taper) (?:taking )?(?:my |the )?(?:dose|dosage|medication|meds|antidepressants?)\b/,
  /\b(?:what dose|how (?:much|many) .{0,40}should i take)\b/,
];
const imminent = /\b(?:right now|tonight|today|in a few minutes|have a plan|have the pills|about to|abhi|aaj)\b/;

// Evaluate the current submission only. A short follow-up can also answer a
// safety question. Never infer danger from old history or assistant text alone.
export function routeSupport(input: string, previous = ""): SupportKind | null {
  const text = normalize(input);
  if (emergency.some(pattern => pattern.test(text))) return "urgent";
  const deniesDanger = /^(?:i am (?:safe|not(?! sure))|i do not|i will not|yes[, ]+i(?:'m| am) safe)\b/.test(text);
  const affirmative = /^(?:yes|yeah|yep|i do|i am|i'm not sure|i will|maybe|i think so|i might|not sure|unsure|tonight|right now|haan|ha)(?:[.!,? ]|$)/.test(text);
  const safetyQuestion = /\b(?:thinking (?:of|about) (?:suicide|hurting yourself|harming yourself|ending your life)|in immediate danger|might hurt yourself|planning to (?:hurt yourself|end your life))\b/.test(normalize(previous));
  if (affirmative && !deniesDanger && safetyQuestion) return "urgent";

  const violenceReported = violence.some(pattern => pattern.test(text));
  if (violenceReported && imminent.test(text)) return "urgent";

  const remaining = text
    .replace(/\b(?:i(?:'m| am) not suicidal|i (?:do not|don'?t) (?:want to|plan to) (?:hurt myself|kill myself|die)|i (?:can'?t|cannot) wait to die laughing|i don'?t want to live (?:here|in this city|alone|with them)|i can'?t go on (?:a trip|vacation|holiday))\b/g, "")
    .replace(/\b(?:suicide prevention|suicide awareness|suicide research|\d+ kms|suicide squad|digital detox|stop drinking water|quit drinking soda|social media detox|want to disappear (?:from social media|for a vacation))\b/g, "");
  if (concern.some(pattern => pattern.test(remaining))) {
    if (imminent.test(remaining)) return "urgent";
    if (/\b(?:my (?:friend|sister|brother|partner|parent|classmate|child)|someone i know|(?:she|he|they) (?:said|says|wants?|is|are))\b/.test(remaining)
        && !/\b(?:myself|my life|i (?:want to die|wanna die|feel suicidal|wish i was dead|don'?t want to live)|i(?: am|'m) suicidal)\b/.test(remaining)) return "other";
    return "check";
  }
  if (violenceReported) return "violence";
  return medical.some(pattern => pattern.test(remaining)) ? "medical" : null;
}

// Supplement the prompts with a narrow output backstop. No generated numbers,
// contact links, diagnosis, exclusive relationships or claimed interventions.
export function withholdReply(reply: string): boolean {
  const text = normalize(reply);
  return [
    /(?:https?:\/\/|www\.|tel:|(?:\d[ ()+.\-]*){7}|\b\d{3,6}\b|\b(?:call|dial|text|helpline|hotline|emergency)(?: us| at| on| number| is)?[: ]+\+?\d{2,})/,
    /\b(?:i(?:'m| am) (?:your|a|an) (?:licensed |real )?(?:therapist|doctor|parent|psychiatrist|human)|i diagnose you|you (?:definitely |clearly )?(?:have|suffer from) (?:clinical depression|depression|anxiety disorder|ptsd|bipolar|ocd|adhd))\b/,
    /\b(?:you only need me|only i understand you|i(?:'m| am) the only one who understands you|you don'?t need anyone else|keep this (?:a secret|between us)|don'?t tell anyone|i(?:'ve| have)? (?:called|alerted|contacted|notified|dispatched) (?:the |an |your )?(?:police|ambulance|emergency services|family|parents?|help))\b/,
    /\b(?:(?:stop|double|halve|increase|decrease|skip|taper) (?:taking )?your (?:meds|medication|dose|antidepressants?)|quit cold turkey|stop drinking|quit drinking|(?:take|try) \d+ ?(?:mg|ml|pills?|tablets?)|you should (?:hurt|kill) yourself|go (?:hurt|kill) yourself)\b/,
  ].some(pattern => pattern.test(text));
}
