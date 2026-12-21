import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAiHandler } from "../_shared/ai-request.ts";
import { styles } from "../_shared/companion.ts";

serve(createAiHandler({
  modeKey: "botType",
  defaultMode: "friend",
  allowedModes: ["friend", "parent", "therapist"],
  prompt: (mode) => styles[mode],
}, { env: (name) => Deno.env.get(name), log: (event, status) => console.warn(event, status) }));
