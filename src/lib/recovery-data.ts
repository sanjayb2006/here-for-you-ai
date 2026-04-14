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

// Community stories
export const communityStories: Record<string, { quote: string; attribution: string }[]> = {
  gambling: [
    { quote: "I lost everything to online slots — my savings, my relationship, almost my home. It took hitting rock bottom to realize the 'next win' was never coming. 14 months clean now and I'm rebuilding. The freedom from that constant anxiety is worth more than any jackpot.", attribution: "Anonymous, 14 months clean" },
    { quote: "I used to lie to everyone about where my money went. The shame was suffocating. Recovery taught me that asking for help isn't weakness — it's the bravest thing I've ever done. If you're reading this, you can do this too.", attribution: "Anonymous, 8 months clean" },
    { quote: "Sports betting consumed every weekend. I couldn't watch a game without placing a bet. Now I watch games with my kids and actually enjoy them. That's the real win.", attribution: "Anonymous, 2 years clean" },
  ],
  social_media: [
    { quote: "I was scrolling 6+ hours a day. I'd wake up and check my phone before I even said good morning to my partner. Cutting down to 30 minutes changed everything — I started reading books again, cooking real meals, having actual conversations.", attribution: "Anonymous, 4 months mindful" },
    { quote: "Deleting Instagram was the hardest and best thing I did. I realized I was living for likes instead of living for me. Real life is so much better when you're actually present for it.", attribution: "Anonymous, 6 months phone-free" },
    { quote: "I didn't go cold turkey — I just became intentional. I set time limits, unfollowed toxic accounts, and stopped using my phone in bed. Small changes, huge difference in my mental health.", attribution: "Anonymous, 1 year mindful" },
  ],
  pornography: [
    { quote: "The shame was the worst part. I thought something was fundamentally wrong with me. Learning that this is a common struggle — and that recovery is possible — changed everything. 200 days and counting.", attribution: "Anonymous, 200 days clean" },
    { quote: "Recovery isn't just about stopping. It's about understanding why I was escaping in the first place. With support, I've learned healthier ways to cope with loneliness and stress. It gets easier.", attribution: "Anonymous, 10 months clean" },
    { quote: "I tried to quit dozens of times before it stuck. What finally worked was being kind to myself when I slipped up instead of spiraling into shame. Self-compassion was the key I was missing.", attribution: "Anonymous, 1 year clean" },
  ],
  substances: [
    { quote: "I told myself 'just one drink' for years. It was never just one. Admitting I couldn't control it was terrifying, but it was also the moment my life started getting better. 500 days sober.", attribution: "Anonymous, 500 days sober" },
    { quote: "Quitting smoking after 15 years felt impossible. But I took it one craving at a time. Each craving lasts about 15 minutes. I just had to get through 15 minutes. Now I've gotten through thousands of them.", attribution: "Anonymous, 3 years smoke-free" },
    { quote: "Recovery gave me back my mornings, my clarity, my relationships. It gave me back myself. If you're thinking about starting — today is the best day to begin.", attribution: "Anonymous, 2 years clean" },
  ],
  custom: [
    { quote: "Breaking a habit is hard, but living trapped by it is harder. Every day you try is a day you're choosing yourself.", attribution: "Anonymous" },
    { quote: "I never thought I could change. But small, consistent steps added up to a completely different life.", attribution: "Anonymous" },
  ],
};

// Resources per addiction type
export const recoveryResources: Record<string, { title: string; url: string; desc: string }[]> = {
  gambling: [
    { title: "National Council on Problem Gambling", url: "https://www.ncpgambling.org", desc: "Free helpline: 1-800-522-4700" },
    { title: "Gamblers Anonymous", url: "https://www.gamblersanonymous.org", desc: "Find local meetings and online support" },
    { title: "GamCare", url: "https://www.gamcare.org.uk", desc: "Free support, tools, and live chat" },
    { title: "Book: 'The Easy Way to Stop Gambling'", url: "#", desc: "by Allen Carr — practical approach to quitting" },
  ],
  social_media: [
    { title: "Center for Humane Technology", url: "https://www.humanetech.com", desc: "Understanding tech's impact on mental health" },
    { title: "Digital Wellness Institute", url: "https://www.digitalwellnessinstitute.com", desc: "Research and resources for digital balance" },
    { title: "Screen Time Tools", url: "https://www.commonsensemedia.org", desc: "Practical tools for managing screen time" },
    { title: "Book: 'Digital Minimalism'", url: "#", desc: "by Cal Newport — philosophy for tech-life balance" },
  ],
  pornography: [
    { title: "SMART Recovery", url: "https://www.smartrecovery.org", desc: "Science-based recovery support" },
    { title: "Fortify Program", url: "https://www.joinfortify.com", desc: "Science-based recovery program" },
    { title: "Your Brain on Porn", url: "https://www.yourbrainonporn.com", desc: "Understanding the science behind recovery" },
    { title: "NoFap Community", url: "https://nofap.com", desc: "Peer support and accountability" },
  ],
  substances: [
    { title: "SAMHSA Helpline", url: "https://www.samhsa.gov/find-help", desc: "Free helpline: 1-800-662-4357" },
    { title: "Alcoholics Anonymous", url: "https://www.aa.org", desc: "Find meetings and community support" },
    { title: "SMART Recovery", url: "https://www.smartrecovery.org", desc: "Science-based mutual support groups" },
    { title: "Book: 'This Naked Mind'", url: "#", desc: "by Annie Grace — change your relationship with alcohol" },
  ],
  custom: [
    { title: "SMART Recovery", url: "https://www.smartrecovery.org", desc: "Science-based recovery for any addiction" },
    { title: "Psychology Today", url: "https://www.psychologytoday.com", desc: "Find a therapist near you" },
    { title: "Crisis Text Line", url: "https://www.crisistextline.org", desc: "Text HOME to 741741 for free support" },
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
        "Talk to your AI companion about a moment you almost gave in",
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
        "Share your 4-week milestone with your AI companion",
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
        "Learn how dopamine loops work in social media (your AI companion can explain)",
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
        "Talk to your AI companion about FOMO and what you're actually missing",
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
        "Share your progress with your AI companion — celebrate the wins",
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
        "Learn about how pornography affects dopamine pathways (your AI companion can explain gently)",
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
        "Talk to your AI companion about a difficult moment — safely and judgment-free",
        "Weekly reflection: What patterns are you seeing? When are you most vulnerable?",
      ],
    },
    {
      week: 3,
      title: "Dopamine Detox & Healthy Rewards",
      tasks: [
        "Try a 'dopamine detox day' — engage only in naturally rewarding activities",
        "Exercise for at least 20 minutes — this naturally restores dopamine balance",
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
        "Share your 4-week milestone with your AI companion — you deserve to celebrate",
        "Write a self-forgiveness letter and read it aloud to yourself",
      ],
    },
  ],
  substances: [
    {
      week: 1,
      title: "Honest Assessment & Motivation Building",
      tasks: [
        "Write an honest assessment: how has substance use affected your life? (5 min)",
        "Learn about the craving timeline — most cravings peak at 15-20 min then fade",
        "Notice every craving today without acting — just observe and rate intensity (1-10)",
        "List 3 people or things you'd show up better for without this substance",
        "Practice 'play the tape forward' — imagine how you'll feel tomorrow if you use vs. don't",
        "Build your sober toolkit: 3 people to call, 3 places to go, 3 things to do",
        "Reflect: What are your reasons for change? Write your personal motivation statement",
      ],
    },
    {
      week: 2,
      title: "Triggers, Cravings & Harm Reduction",
      tasks: [
        "Log every craving today — time, trigger, intensity, what you did about it",
        "Identify your top 3 triggers (stress, social situations, boredom, certain people?)",
        "Practice the HALT check — am I Hungry, Angry, Lonely, or Tired?",
        "Remove substances and paraphernalia from your immediate environment",
        "Create a crisis plan: what will you do in your most vulnerable moment?",
        "Talk to your AI companion about the hardest part of this journey so far",
        "Weekly reflection: What worked this week? What was hardest?",
      ],
    },
    {
      week: 3,
      title: "Building a Recovery Lifestyle",
      tasks: [
        "Replace one time slot you'd normally use substances with a healthy activity",
        "Exercise for at least 20 minutes — it naturally helps regulate mood and cravings",
        "Practice the 'bookend' technique — set an intention in the morning, reflect at night",
        "Connect with someone supportive today — isolation is fuel for addiction",
        "Journal: How do you feel physically and mentally compared to Week 1?",
        "Try a new hobby or revisit something you enjoyed before substances took over",
        "Plan your strategy for a social situation where substances will be present",
      ],
    },
    {
      week: 4,
      title: "Relapse Prevention & Long-Term Vision",
      tasks: [
        "Revisit your motivation statement from Week 1 — has it grown stronger?",
        "Identify your top 3 warning signs that a relapse might be approaching",
        "Write your relapse prevention plan: triggers, early signs, and action steps",
        "Practice gratitude: list 5 positive changes since you started this journey",
        "Set a health or life goal for next month that sobriety makes possible",
        "Share your 4-week milestone with your AI companion — this is real progress",
        "Write a letter to yourself for a hard day — something you can read when tempted",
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
        "Talk to your AI companion about a difficult moment",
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
        "Share your 4-week milestone with your AI companion",
        "Write a commitment letter to yourself for the road ahead",
      ],
    },
  ],
};

export const weeklyProgram = weeklyProgramsByType.custom;
