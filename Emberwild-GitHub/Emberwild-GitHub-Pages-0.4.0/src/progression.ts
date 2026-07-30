export interface ExperienceState {
  experience: number;
  level: number;
}

export function experienceForNextLevel(level: number): number {
  return 40 + Math.max(0, Math.floor(level)) * 25;
}

export function grantExperience(state: ExperienceState, amount: number): { levelsGained: number } {
  let remaining = Math.max(0, Math.floor(amount));
  let levelsGained = 0;
  state.experience = Math.max(0, Math.floor(state.experience));
  state.level = Math.max(0, Math.floor(state.level));
  while (remaining > 0) {
    const needed = experienceForNextLevel(state.level) - state.experience;
    const applied = Math.min(remaining, needed);
    state.experience += applied;
    remaining -= applied;
    if (state.experience >= experienceForNextLevel(state.level)) {
      state.experience = 0;
      state.level += 1;
      levelsGained += 1;
    }
  }
  return { levelsGained };
}
