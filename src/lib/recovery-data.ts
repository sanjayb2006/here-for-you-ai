export type AddictionType = 'gambling' | 'social_media' | 'pornography' | 'substances';

export const addictionConfig: Record<AddictionType, {
  label: string;
  emoji: string;
  description: string;
  color: string;
  bgGradient: string;
  borderColor: string;
  accentText: string;
}> = {
  gambling: {
    label: 'Gambling',
    emoji: '🎰',
    description: 'Break the cycle of chasing losses',
    color: 'from-red-900/40 to-red-800/20',
    bgGradient: 'from-red-500/20 to-red-900/10',
    borderColor: 'border-red-500/30',
    accentText: 'text-red-400',
  },
  social_media: {
    label: 'Social Media & Phone',
    emoji: '📱',
    description: 'Reclaim your time and attention',
    color: 'from-blue-900/40 to-blue-800/20',
    bgGradient: 'from-blue-500/20 to-blue-900/10',
    borderColor: 'border-blue-500/30',
    accentText: 'text-blue-400',
  },
  pornography: {
    label: 'Pornography',
    emoji: '🔞',
    description: 'Rebuild healthy relationships and self-image',
    color: 'from-pink-900/40 to-rose-800/20',
    bgGradient: 'from-pink-500/20 to-rose-900/10',
    borderColor: 'border-pink-500/30',
    accentText: 'text-pink-400',
  },
  substances: {
    label: 'Substances',
    emoji: '🚬',
    description: 'Alcohol, smoking, or drugs — we\'re here',
    color: 'from-emerald-900/40 to-green-800/20',
    bgGradient: 'from-emerald-500/20 to-green-900/10',
    borderColor: 'border-emerald-500/30',
    accentText: 'text-emerald-400',
  },
};

export const milestones = [3, 7, 14, 30, 60, 90];

export const getMilestoneMessage = (days: number): string | null => {
  if (days === 3) return "3 days strong! 🔥 The hardest part is starting — you did it.";
  if (days === 7) return "One full week! 🌟 You're building real momentum.";
  if (days === 14) return "Two weeks! 💪 New neural pathways are forming.";
  if (days === 30) return "ONE MONTH! 🎉 This is a massive achievement.";
  if (days === 60) return "60 days! 🏆 You're rewriting your story.";
  if (days === 90) return "90 DAYS! 🌈 You've proven you can do this.";
  return null;
};

export const weeklyProgram = [
  {
    week: 1,
    title: "Awareness & Acknowledgment",
    tasks: [
      "Write down why you want to change (5 min)",
      "Notice your triggers today without acting — just observe",
      "Share one honest feeling in your recovery chat",
      "List 3 things you'd gain from recovery",
      "Do a 5-minute guided breathing exercise",
      "Write a letter to your future self",
      "Reflect: What's one thing you're proud of this week?",
    ],
  },
  {
    week: 2,
    title: "Identifying Triggers",
    tasks: [
      "Log every urge in your trigger journal today",
      "Identify your top 3 triggers",
      "Create a 'when urge hits' action plan",
      "Practice the HALT check (Hungry, Angry, Lonely, Tired)",
      "Find one healthy replacement activity",
      "Talk to your AI companion about a difficult moment",
      "Weekly reflection: What patterns do you see?",
    ],
  },
  {
    week: 3,
    title: "Building Replacement Habits",
    tasks: [
      "Try your replacement activity when an urge hits",
      "Set up your environment for success (remove triggers)",
      "Practice urge surfing for 10 minutes",
      "Connect with someone you trust about your journey",
      "Journal about how you feel compared to Week 1",
      "Celebrate your progress — do something kind for yourself",
      "Plan your strategy for a high-risk situation",
    ],
  },
  {
    week: 4,
    title: "Strengthening Your Why",
    tasks: [
      "Revisit your 'why' from Week 1 — has it evolved?",
      "Write about who you're becoming through this process",
      "Help someone else (even a small act of kindness)",
      "Practice gratitude — list 5 things you're thankful for",
      "Set a goal for next month",
      "Share your 4-week milestone with your AI companion",
      "Write a commitment letter to yourself for the road ahead",
    ],
  },
];
