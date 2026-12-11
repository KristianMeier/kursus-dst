import type { DatabaseSync } from 'node:sqlite';
import {
  BADGES,
  computeGameState,
  nextMilestone,
  type Badge,
  type BadgeId,
  type GameState,
} from '../game/engine.ts';
import { listCheckins } from './checkins-repository.ts';
import { listAllHabits } from './habits-repository.ts';

/** The game state as the API sends it: the engine's state plus the next journey milestone. */
export type GameResponse = GameState & {
  nextMilestone: { label: string; daysLeft: number } | null;
};

/** Reads habits and check-ins from the database and lets the engine compute the game state. */
export function loadGameState(db: DatabaseSync, today: string): GameState {
  return computeGameState(listAllHabits(db), listCheckins(db), today);
}

export function toGameResponse(state: GameState): GameResponse {
  return { ...state, nextMilestone: nextMilestone(state.stage) };
}

export function badgeDetails(ids: readonly BadgeId[]): Badge[] {
  return BADGES.filter((badge) => ids.includes(badge.id));
}
