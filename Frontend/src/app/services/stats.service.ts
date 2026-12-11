import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Badge } from './game.service';

export type HeatmapDay = {
  date: string;
  planned: number;
  done: number;
  /** 0–1, or null when nothing was planned. */
  ratio: number | null;
  future: boolean;
};

export type Stats = {
  heatmap: HeatmapDay[];
  bestStreak: number;
  totalXp: number;
  totalCheckins: number;
  mostCompletedHabit: { name: string; emoji: string | null; count: number } | null;
  badges: (Badge & { earned: boolean })[];
};

@Injectable({ providedIn: 'root' })
export class StatsService {
  private readonly http = inject(HttpClient);

  get(date: string): Observable<Stats> {
    return this.http.get<Stats>('/api/stats', { params: { date } });
  }
}
