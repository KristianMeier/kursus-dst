import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Badge, GameState } from './game.service';
import { Habit } from './habits.service';

export type TodayHabit = Habit & { done: boolean };

export type TodayResponse = {
  date: string;
  habits: TodayHabit[];
  /** All active habits, also those not planned on this day. */
  totalHabits: number;
  game: GameState;
};

export type CheckinResponse = {
  game: GameState;
  newBadges: Badge[];
};

/** The "I dag" page: the day's habits and checking them off. */
@Injectable({ providedIn: 'root' })
export class TodayService {
  private readonly http = inject(HttpClient);

  get(date: string): Observable<TodayResponse> {
    return this.http.get<TodayResponse>('/api/today', { params: { date } });
  }

  checkIn(habitId: number, date: string): Observable<CheckinResponse> {
    return this.http.post<CheckinResponse>('/api/checkins', { habitId, date });
  }

  undo(habitId: number, date: string): Observable<{ game: GameState }> {
    return this.http.delete<{ game: GameState }>('/api/checkins', {
      params: { habitId, date },
    });
  }
}
