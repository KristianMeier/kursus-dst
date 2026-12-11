import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEALS: { id: Meal; label: string }[] = [
  { id: 'breakfast', label: 'Morgenmad' },
  { id: 'lunch', label: 'Frokost' },
  { id: 'dinner', label: 'Aftensmad' },
  { id: 'snack', label: 'Mellemmåltider' },
];

export type FoodItem = { id: number; name: string; kcal: number; proteinG: number | null };

export type FoodEntryInput = {
  date: string;
  meal: Meal;
  name: string;
  kcal: number;
  proteinG: number | null;
};

export type FoodEntry = FoodEntryInput & { id: number; createdAt: string };

export type CalorieDay = {
  date: string;
  entries: FoodEntry[];
  totalKcal: number;
  totalProteinG: number;
  goal: number | null;
};

/** The calorie counter (beta). */
@Injectable({ providedIn: 'root' })
export class CaloriesService {
  private readonly http = inject(HttpClient);

  getDay(date: string): Observable<CalorieDay> {
    return this.http.get<CalorieDay>('/api/calories/entries', { params: { date } });
  }

  searchItems(q: string): Observable<FoodItem[]> {
    return this.http.get<FoodItem[]>('/api/calories/items', { params: { q } });
  }

  createEntry(input: FoodEntryInput): Observable<FoodEntry> {
    return this.http.post<FoodEntry>('/api/calories/entries', input);
  }

  updateEntry(id: number, input: FoodEntryInput): Observable<FoodEntry> {
    return this.http.put<FoodEntry>(`/api/calories/entries/${id}`, input);
  }

  deleteEntry(id: number): Observable<void> {
    return this.http.delete<void>(`/api/calories/entries/${id}`);
  }
}
