import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export type BadgeId =
  | 'first-step'
  | 'one-week'
  | 'two-weeks'
  | 'perfect-day'
  | 'comeback'
  | 'halfway'
  | 'journey-complete'
  | 'collector';

export type Badge = {
  id: BadgeId;
  name: string;
  emoji: string;
  description: string;
};

/** The game state computed by the backend's rule engine. */
export type GameState = {
  totalXp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  streak: number;
  bestStreak: number;
  freezes: number;
  stage: number;
  totalCheckins: number;
  badges: BadgeId[];
  today: { planned: number; done: number; allDone: boolean };
  nextMilestone: { label: string; daysLeft: number } | null;
};

@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly http = inject(HttpClient);

  get(date: string): Observable<GameState> {
    return this.http.get<GameState>('/api/game', { params: { date } });
  }
}
