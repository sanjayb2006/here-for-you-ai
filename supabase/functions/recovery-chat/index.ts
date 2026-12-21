import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAiHandler } from "../_shared/ai-request.ts";
import { recoveryStyles } from "../_shared/companion.ts";

serve(createAiHandler({
  modeKey: "addictionType",
  defaultMode: "gambling",
  allowedModes: ["gambling", "social_media", "pornography", "substances", "custom"],
  prompt: (mode) => recoveryStyles[mode],
}, { env: (name) => Deno.env.get(name), log: (event, status) => console.warn(event, status) }));
