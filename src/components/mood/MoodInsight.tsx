import { AskForReflection } from "@/components/AskForReflection";

interface MoodInsightProps {
  moodLabel: string;
  note: string | null;
}

export default function MoodInsight({ moodLabel, note }: MoodInsightProps) {
  return <AskForReflection scope="mood" mode="friend"
    label={note ? "Reflect with AI · share mood and note" : "Reflect with AI · share mood"}
    prompt={`Offer a short, supportive reflection on this reported mood: ${moodLabel}.${note ? " Note: " + note : ""}`} />;
}
