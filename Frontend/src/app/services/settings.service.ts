import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

export type Settings = {
  betaCalories: boolean;
  caloriesGoal: number | null;
};

/**
 * Settings incl. beta features. The current settings are kept in a signal,
 * so the menu can show "Kalorier" as soon as the beta feature is switched on.
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly http = inject(HttpClient);

  readonly settings = signal<Settings>({ betaCalories: false, caloriesGoal: null });

  load(): Observable<Settings> {
    return this.http.get<Settings>('/api/settings').pipe(tap((s) => this.settings.set(s)));
  }

  save(changes: Partial<Settings>): Observable<Settings> {
    return this.http.put<Settings>('/api/settings', changes).pipe(tap((s) => this.settings.set(s)));
  }
}
