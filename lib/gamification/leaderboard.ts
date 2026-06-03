import type { LeagueBot } from "@/types/database";

const BOT_NAMES = [
  "Pixel Pat", "Sprint Sage", "Deepwork Dani", "Clock Nova", "Focus Finn",
  "Inbox Iris", "Draft Dex", "Ship Sam", "Flow Faye", "Loop Leo",
  "Task Tia", "Quiet Quinn", "Build Bea", "Rhythm Rai", "Peak Pia",
  "Timer Theo", "Plan Priya", "Stack Sol", "Bright Bo", "Muse Mira",
  "Code Cora", "Admin Ari", "Design Dev", "Write Wynn", "Focus Flo",
  "Batch Ben", "Streak Sia", "Review Rue", "Calm Kai"
];

function seededRandom(seed: string) {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return () => {
    hash += hash << 13;
    hash ^= hash >>> 7;
    hash += hash << 3;
    hash ^= hash >>> 17;
    hash += hash << 5;
    return ((hash >>> 0) % 10000) / 10000;
  };
}

export function generateLeagueBots(userId: string, weekStartsOn: string, userWeeklyXp: number): LeagueBot[] {
  // Seed by user/week so competitors feel alive without reshuffling identities.
  const random = seededRandom(`${userId}:${weekStartsOn}`);

  return BOT_NAMES.map((name, index) => {
    const temperament = index % 3 === 0 ? "closer" : index % 3 === 1 ? "sprinter" : "steady";
    const baseline = Math.max(30, userWeeklyXp * (0.35 + random() * 1.25));

    return {
      id: `bot-${index + 1}`,
      name,
      temperament,
      weeklyXp: Math.round(baseline + random() * 180)
    };
  });
}

export function incrementBotScores(bots: LeagueBot[], now = new Date()): LeagueBot[] {
  const hour = now.getHours();

  return bots.map((bot, index) => {
    // Bot temperaments create Duolingo-style pressure spikes at different times.
    const pressureMultiplier =
      bot.temperament === "closer" && hour >= 18 ? 2.2 :
      bot.temperament === "sprinter" && hour <= 10 ? 1.8 :
      1;
    const pulse = ((now.getMinutes() + index * 7) % 11) + 1;
    const increment = Math.round(pulse * pressureMultiplier);

    return {
      ...bot,
      weeklyXp: bot.weeklyXp + increment
    };
  });
}

export function buildLeaderboardRows(userName: string, userWeeklyXp: number, bots: LeagueBot[]) {
  // The promotion zone is always the top 3 after user and bot scores are merged.
  return [
    { id: "user", name: userName, weeklyXp: userWeeklyXp, isUser: true },
    ...bots.map((bot) => ({ ...bot, isUser: false }))
  ].sort((a, b) => b.weeklyXp - a.weeklyXp)
   .map((row, index) => ({ ...row, rank: index + 1, promotionZone: index < 3 }));
}
