export function xpNeededForLevel(level: number): number {
  return Math.max(1, level) * 100;
}

export function deriveLevelFromXp(totalXp: number): number {
  let level = 1;
  let remainingXp = Math.max(0, totalXp);

  while (remainingXp >= xpNeededForLevel(level)) {
    remainingXp -= xpNeededForLevel(level);
    level += 1;
  }

  return level;
}

export function levelProgress(totalXp: number) {
  let level = 1;
  let xpIntoLevel = Math.max(0, totalXp);

  while (xpIntoLevel >= xpNeededForLevel(level)) {
    xpIntoLevel -= xpNeededForLevel(level);
    level += 1;
  }

  const needed = xpNeededForLevel(level);

  return {
    level,
    xpIntoLevel,
    needed,
    percent: Math.round((xpIntoLevel / needed) * 100)
  };
}
