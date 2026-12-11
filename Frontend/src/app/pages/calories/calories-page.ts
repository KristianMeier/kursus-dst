import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FoodEntryForm } from '../../components/food-entry-form/food-entry-form';
import {
  CalorieDay,
  CaloriesService,
  FoodEntry,
  FoodEntryInput,
  MEALS,
  Meal,
} from '../../services/calories.service';
import { SettingsService } from '../../services/settings.service';
import { apiErrorMessage } from '../../utils/api-error';
import { addDays, formatLongDate, formatNumber, todayString } from '../../utils/dates';
import { inputValue } from '../../utils/dom';

/** What the form is doing: adding to a meal, or editing an entry. */
type Editing = { meal: Meal; entry: FoodEntry | null };

/** Beta: a simple, manual calorie counter. */
@Component({
  selector: 'app-calories-page',
  imports: [FoodEntryForm],
  templateUrl: './calories-page.html',
  styleUrl: './calories-page.css',
})
export class CaloriesPage implements OnInit {
  private readonly caloriesService = inject(CaloriesService);
  private readonly settingsService = inject(SettingsService);

  protected readonly meals = MEALS;
  protected readonly formatNumber = formatNumber;
  protected readonly inputValue = inputValue;
  protected readonly today = todayString();

  protected readonly date = signal(this.today);
  protected readonly day = signal<CalorieDay | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly editing = signal<Editing | null>(null);
  protected readonly busy = signal(false);
  protected readonly editingGoal = signal(false);
  protected readonly goalText = signal('');

  protected readonly heading = computed(() => formatLongDate(this.date()));

  /** "120 kcal over målet" / "380 kcal tilbage" – neutral wording, never red. */
  protected readonly goalStatus = computed(() => {
    const day = this.day();
    if (!day || day.goal === null) return null;
    const difference = day.totalKcal - day.goal;
    if (difference > 0) return `${formatNumber(difference)} kcal over målet`;
    return `${formatNumber(-difference)} kcal tilbage`;
  });

  protected readonly goalPercent = computed(() => {
    const day = this.day();
    if (!day || !day.goal) return 0;
    return Math.min(100, Math.round((day.totalKcal / day.goal) * 100));
  });

  ngOnInit(): void {
    this.load();
  }

  protected changeDay(days: number): void {
    this.date.set(addDays(this.date(), days));
    this.editing.set(null);
    this.load();
  }

  protected entriesFor(meal: Meal): FoodEntry[] {
    return this.day()?.entries.filter((entry) => entry.meal === meal) ?? [];
  }

  protected mealTotal(meal: Meal): number {
    return this.entriesFor(meal).reduce((sum, entry) => sum + entry.kcal, 0);
  }

  protected save(input: FoodEntryInput): void {
    const editing = this.editing();
    if (!editing) return;
    this.busy.set(true);
    const request = editing.entry
      ? this.caloriesService.updateEntry(editing.entry.id, input)
      : this.caloriesService.createEntry(input);
    request.subscribe({
      next: () => {
        this.busy.set(false);
        this.editing.set(null);
        this.load();
      },
      error: (err: unknown) => this.showError(err),
    });
  }

  protected remove(entry: FoodEntry): void {
    if (!confirm(`Slet "${entry.name}"?`)) return;
    this.caloriesService.deleteEntry(entry.id).subscribe({
      next: () => this.load(),
      error: (err: unknown) => this.showError(err),
    });
  }

  protected startGoalEdit(): void {
    this.goalText.set(String(this.day()?.goal ?? ''));
    this.editingGoal.set(true);
  }

  protected saveGoal(event: Event): void {
    event.preventDefault();
    const text = this.goalText().trim();
    const goal = text === '' ? null : Number(text);
    this.settingsService.save({ caloriesGoal: goal }).subscribe({
      next: () => {
        this.editingGoal.set(false);
        this.load();
      },
      error: (err: unknown) => this.showError(err),
    });
  }

  private load(): void {
    this.caloriesService.getDay(this.date()).subscribe({
      next: (day) => {
        this.day.set(day);
        this.error.set(null);
      },
      error: (err: unknown) => this.showError(err),
    });
  }

  private showError(err: unknown): void {
    this.busy.set(false);
    this.error.set(apiErrorMessage(err));
  }
}
