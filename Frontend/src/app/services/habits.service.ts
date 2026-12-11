import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export type Habit = {
  id: number;
  name: string;
  emoji: string | null;
  /** Digits 1–7, 1 = Monday. '1234567' = every day. */
  weekdays: string;
  createdAt: string;
  archivedAt: string | null;
};

export type HabitInput = {
  name: string;
  emoji: string | null;
  weekdays: string;
};

export const MAX_HABITS = 8;

/** The small list of emojis you can pick for a habit. */
export const HABIT_EMOJIS = [
  '💧',
  '🚶',
  '📖',
  '🧹',
  '🏃',
  '🧘',
  '🥗',
  '😴',
  '🦷',
  '💊',
  '🎸',
  '✍️',
  '🌱',
  '📵',
  '🍎',
  '💪',
];

@Injectable({ providedIn: 'root' })
export class HabitsService {
  private readonly http = inject(HttpClient);

  list(): Observable<Habit[]> {
    return this.http.get<Habit[]>('/api/habits');
  }

  create(input: HabitInput): Observable<Habit> {
    return this.http.post<Habit>('/api/habits', input);
  }

  update(id: number, input: HabitInput): Observable<Habit> {
    return this.http.put<Habit>(`/api/habits/${id}`, input);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/api/habits/${id}`);
  }
}
