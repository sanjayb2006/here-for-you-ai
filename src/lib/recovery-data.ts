export type AddictionType = 'gambling' | 'social_media' | 'pornography' | 'substances' | 'custom';

export const addictionConfig: Record<Exclude<AddictionType, 'custom'>, {
  label: string;
  cardLabel: string;
  emoji: string;
  description: string;
  color: string;
  bgGradient: string;
  borderColor: string;
  accentText: string;
}> = {
  gambling: {
    label: 'Gambling',
    cardLabel: 'I want to stop gambling',
    emoji: '🎰',
    description: 'Break the cycle of chasing losses',
    color: 'from-red-900/40 to-red-800/20',
    bgGradient: 'from-red-500/20 to-red-900/10',
    borderColor: 'border-red-500/30',
    accentText: 'text-red-400',
  },
  social_media: {
    label: 'Social Media & Phone',
    cardLabel: "I'm spending too much time on my phone or social media",
    emoji: '📱',
    description: 'Reclaim your time and attention',
    color: 'from-blue-900/40 to-blue-800/20',
    bgGradient: 'from-blue-500/20 to-blue-900/10',
    borderColor: 'border-blue-500/30',
    accentText: 'text-blue-400',
  },
  pornography: {
    label: 'Pornography',
    cardLabel: 'I want to overcome pornography',
    emoji: '🔞',
    description: 'Rebuild healthy relationships and self-image',
    color: 'from-pink-900/40 to-rose-800/20',
    bgGradient: 'from-pink-500/20 to-rose-900/10',
    borderColor: 'border-pink-500/30',
    accentText: 'text-pink-400',
  },
  substances: {
    label: 'Substances',
    cardLabel: "I'm struggling with alcohol, smoking or substances",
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

// Daily motivational quotes per addiction type
export const motivationalQuotes: Record<string, string[]> = {
  gambling: [
    "The only sure bet is the one you don't make. Your future self is counting on you.",
    "You can't win back what you lost, but you can save everything you have left.",
    "Luck is not a strategy. Your discipline today is your fortune tomorrow.",
    "Every dollar saved is a victory. Every urge resisted is strength proven.",
    "The house always wins — but so do you, when you walk away.",
    "Recovery isn't about willpower. It's about building a life you don't need to escape from.",
    "The rush fades. The debt stays. Choose the life that lasts.",
  ],
  social_media: [
    "Your real life is more beautiful than any feed. Look up.",
    "Attention is your most precious resource. Guard it fiercely.",
    "The people who matter most are the ones you can see without a screen.",
    "You don't need to document it for it to count.",
    "Comparison is the thief of joy. Your journey is yours alone.",
    "One hour of real connection is worth more than a thousand likes.",
    "The best things in life aren't on your phone.",
  ],
  pornography: [
    "You are so much more than this struggle. Every day, you're proving that.",
    "Healing isn't linear. What matters is that you keep showing up.",
    "Shame keeps you stuck. Self-compassion sets you free.",
    "You deserve real connection, real intimacy. Keep reaching for it.",
    "The urge is temporary. The person you're becoming is permanent.",
    "There is no shame in struggling. There is only courage in trying.",
    "You're not broken. You're human. And you're getting stronger.",
  ],
  substances: [
    "One day at a time. That's all you ever need to do.",
    "Sobriety isn't a sacrifice. It's the best decision you'll ever make.",
    "You don't have to see the whole staircase. Just take the next step.",
    "The chains of habit are too light to be felt until they're too heavy to be broken. You're breaking them.",
    "Recovery is not about what you give up. It's about what you gain.",
    "Every morning sober is a morning won.",
    "You are worth more than any substance could ever make you feel.",
  ],
  custom: [
    "Change is uncomfortable. That discomfort means you're growing.",
    "Every habit was learned. Every habit can be unlearned.",
    "You've survived 100% of your hardest days. You'll survive this one too.",
    "Progress, not perfection. Always.",
    "The person you're becoming is waiting on the other side of this struggle.",
    "Small steps still move you forward.",
    "You chose to be here. That alone takes courage.",
  ],
};

export const getDailyQuote = (type: string): string => {
  const quotes = motivationalQuotes[type] || motivationalQuotes.custom;
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  return quotes[dayOfYear % quotes.length];
};

// Resources per addiction type
export const recoveryResources: Record<string, { title: string; url: string; desc: string }[]> = {
  gambling: [
    { title: "Gamblers Anonymous", url: "https://www.gamblersanonymous.org", desc: "Find local meetings and online support" },
    { title: "GamCare", url: "https://www.gamcare.org.uk", desc: "Free support, tools, and live chat" },
  ],
  social_media: [
    { title: "Center for Humane Technology", url: "https://www.humanetech.com", desc: "Understanding tech's impact on mental health" },
    { title: "Digital Wellness Institute", url: "https://www.digitalwellnessinstitute.com", desc: "Research and resources for digital balance" },
    { title: "Screen Time Tools", url: "https://www.commonsensemedia.org", desc: "Practical tools for managing screen time" },
  ],
  pornography: [
    { title: "SMART Recovery", url: "https://www.smartrecovery.org", desc: "Science-based recovery support" },
  ],
  substances: [
    { title: "Alcoholics Anonymous", url: "https://www.aa.org", desc: "Find meetings and community support" },
    { title: "SMART Recovery", url: "https://www.smartrecovery.org", desc: "Science-based mutual support groups" },
  ],
  custom: [
    { title: "SMART Recovery", url: "https://www.smartrecovery.org", desc: "Science-based recovery for any addiction" },
    { title: "Psychology Today", url: "https://www.psychologytoday.com", desc: "Find a therapist near you" },
  ],
};

export const weeklyProgramsByType: Record<string, {
  week: number;
  title: string;
  tasks: string[];
}[]> = {
  gambling: [
    {
      week: 1,
      title: "Awareness & the Gambling Lie",
      tasks: [
        "Write down 3 times gambling hurt you financially or emotionally (5 min)",
        "Notice every urge today without acting — just observe and note when it hits",
        "Learn about the 'gambler's fallacy' — past losses don't make a win more likely",
        "Calculate how much money you've spent gambling in the last month",
        "Practice 'delay and distract' — wait 30 min before any urge-driven action",
        "Write a letter to your future self about why you're quitting",
        "Reflect: What situations trigger your urge to gamble?",
      ],
    },
    {
      week: 2,
      title: "Identifying Triggers & Financial Awareness",
      tasks: [
        "Log every urge today — note time, place, emotion, and intensity (1-10)",
        "Identify your top 3 gambling triggers (payday, boredom, sports events?)",
        "Create your 'when urge hits' action plan with 3 specific alternatives",
        "Block all gambling apps and websites from your devices",
        "Practice urge surfing: sit with the craving for 15 min, notice it peak and fade",
        "Reflect on a difficult moment and what helped you through it",
        "Weekly reflection: How much money did you save this week by not gambling?",
      ],
    },
    {
      week: 3,
      title: "Building Alternatives & Cognitive Restructuring",
      tasks: [
        "Replace gambling time with a new activity today (exercise, cooking, reading)",
        "Challenge the 'illusion of control' — write 3 reasons why gambling outcomes are random",
        "Practice the 'play the tape forward' technique when an urge hits",
        "Set up a separate savings account and transfer what you'd have gambled",
        "Journal: What emotional need was gambling filling? How can you meet it healthily?",
        "Celebrate your progress — do something kind for yourself (non-gambling reward)",
        "Plan your strategy for an upcoming high-risk situation (big game, payday)",
      ],
    },
    {
      week: 4,
      title: "Strengthening Your Recovery Identity",
      tasks: [
        "Revisit your 'why' from Week 1 — has your motivation deepened?",
        "Write about who you're becoming without gambling in your life",
        "Help someone else today — even a small act of kindness builds new identity",
        "Practice gratitude: list 5 things you have that gambling can't give you",
        "Set a financial goal for next month with the money you're saving",
        "Acknowledge your efforts this month in a way that feels right",
        "Write a commitment letter for the road ahead — include your triggers and your plan",
      ],
    },
  ],
  social_media: [
    {
      week: 1,
      title: "Awareness & Screen Time Reality Check",
      tasks: [
        "Check your phone's screen time report and write down total daily usage (5 min)",
        "Notice every time you pick up your phone today — just observe, don't judge",
        "Notice which notifications draw you back to your phone",
        "List 3 things you'd do with an extra hour each day if you weren't scrolling",
        "Try the 'phone pickup pause' — 3 deep breaths before unlocking your phone",
        "Set your phone to grayscale mode for the rest of today",
        "Reflect: What emotions drive you to open social media? (boredom, loneliness, FOMO?)",
      ],
    },
    {
      week: 2,
      title: "Understanding Your Digital Triggers",
      tasks: [
        "Log every phone pickup today — time, trigger emotion, and what you opened",
        "Identify your top 3 phone/social media triggers",
        "Set app time limits on your 2 most-used social apps",
        "Create phone-free zones: meals and bedroom are now off-limits",
        "Replace one scroll session with a 10-minute walk or reading",
        "Consider a time you felt left out and what you needed",
        "Weekly reflection: How many hours did you reduce compared to Week 1?",
      ],
    },
    {
      week: 3,
      title: "Building Attention Restoration Habits",
      tasks: [
        "Practice 20 minutes of single-tasking today — no phone, no tabs, one activity",
        "Try a nature walk without your phone (or with it on airplane mode)",
        "Set specific 'check-in times' for social media instead of constant access",
        "Unfollow 10 accounts that make you feel worse about yourself",
        "Journal: How has your attention and focus changed since Week 1?",
        "Do a creative activity for 30 min — drawing, writing, cooking, music",
        "Establish an evening phone-free ritual (last hour before bed, no screens)",
      ],
    },
    {
      week: 4,
      title: "Mindful Digital Life Design",
      tasks: [
        "Revisit your screen time goal from Week 1 — how close are you?",
        "Write about how your real-life relationships have changed this month",
        "Curate your feeds intentionally — keep only what adds genuine value",
        "Practice gratitude for 3 real-world experiences you had this week",
        "Set a sustainable daily screen time target for next month",
        "Notice one small change you feel good about",
        "Write your personal 'digital wellness' guidelines for the future",
      ],
    },
  ],
  pornography: [
    {
      week: 1,
      title: "Radical Acceptance & Self-Compassion",
      tasks: [
        "Write yourself a compassionate letter: 'This doesn't define who I am' (5 min)",
        "Notice what you feel before and after an urge",
        "Notice urges today without shame — just observe them like clouds passing",
        "Practice the difference between shame ('I am bad') and guilt ('I did something I don't want to')",
        "Do the HALT check — am I Hungry, Angry, Lonely, or Tired?",
        "Journal about what you're really seeking (connection, comfort, escape?)",
        "Reflect: When did this habit start? What was happening in your life then?",
      ],
    },
    {
      week: 2,
      title: "Identifying Patterns & Triggers",
      tasks: [
        "Log every urge today — time, emotion, situation (no judgment, just data)",
        "Identify your top 3 triggers (stress, loneliness, boredom, late nights?)",
        "Remove easy access: install content blockers on all devices",
        "Create your 'when urge hits' action plan — 3 things to do instead",
        "Practice urge surfing: ride the wave for 15 min, notice it peak and fade",
        "Consider sharing a difficult moment with a person you trust",
        "Weekly reflection: What patterns are you seeing? When are you most vulnerable?",
      ],
    },
    {
      week: 3,
      title: "Making time for things you enjoy",
      tasks: [
        "Make time for an activity you enjoy away from screens",
        "Choose a form of movement that feels comfortable for you",
        "Journal: How is your self-image changing as you build this new habit?",
        "Practice self-compassion meditation for 10 minutes",
        "Connect with someone you trust today — even a casual conversation helps",
        "Do something that makes you feel proud of yourself (cook, create, clean, learn)",
        "Plan for your most vulnerable time this week — what will you do instead?",
      ],
    },
    {
      week: 4,
      title: "Building Your New Identity",
      tasks: [
        "Revisit your compassionate letter from Week 1 — write an updated version",
        "Write about the person you're becoming through this process",
        "Practice seeing yourself as someone who has overcome, not someone who is broken",
        "List 5 things about yourself that have nothing to do with this struggle",
        "Set intentions for next month — what kind of person do you want to be?",
        "Acknowledge your efforts this month in a way that feels right — you deserve to celebrate",
        "Write a self-forgiveness letter and read it aloud to yourself",
      ],
    },
  ],
  custom: [
    {
      week: 1,
      title: "Awareness & Acknowledgment",
      tasks: [
        "Write down why you want to change this habit and what it's costing you (5 min)",
        "Notice your urges and triggers today without acting — just observe",
        "Share one honest feeling about your struggle in your recovery chat",
        "List 3 things you'd gain from breaking this habit",
        "Do a 5-minute guided breathing exercise when an urge hits",
        "Write a letter to your future self about the person you want to become",
        "Reflect: What's one thing you're proud of this week?",
      ],
    },
    {
      week: 2,
      title: "Identifying Triggers",
      tasks: [
        "Log every urge in your trigger journal today — time, emotion, situation",
        "Identify your top 3 triggers for this habit",
        "Create a 'when urge hits' action plan with 3 alternatives",
        "Practice the HALT check (Hungry, Angry, Lonely, Tired)",
        "Find one healthy replacement activity you actually enjoy",
        "Write down one thing that helped you through a difficult moment",
        "Weekly reflection: What patterns do you see?",
      ],
    },
    {
      week: 3,
      title: "Building Replacement Habits",
      tasks: [
        "Try your replacement activity when an urge hits today",
        "Set up your environment for success (remove triggers and cues)",
        "Practice urge surfing for 10 minutes — ride the wave without acting",
        "Connect with someone you trust about your journey",
        "Journal about how you feel compared to Week 1",
        "Celebrate your progress — do something kind for yourself",
        "Plan your strategy for a high-risk situation coming up",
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
        "Set a goal for next month related to your recovery",
        "Acknowledge your efforts this month in a way that feels right",
        "Write a commitment letter to yourself for the road ahead",
      ],
    },
  ],
};

export const weeklyProgram = weeklyProgramsByType.custom;
