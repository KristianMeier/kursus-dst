import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import {
  CaloriesService,
  FoodEntry,
  FoodEntryInput,
  FoodItem,
  MEALS,
  Meal,
} from '../../services/calories.service';
import { inputValue } from '../../utils/dom';

/**
 * Add or edit one food entry. While you type the name, matching items from
 * "Mine varer" are shown, and picking one fills in the numbers.
 */
@Component({
  selector: 'app-food-entry-form',
  templateUrl: './food-entry-form.html',
  styleUrl: './food-entry-form.css',
})
export class FoodEntryForm implements OnInit {
  private readonly caloriesService = inject(CaloriesService);

  readonly date = input.required<string>();
  readonly meal = input.required<Meal>();
  /** The entry being edited, or null when adding a new one. */
  readonly entry = input<FoodEntry | null>(null);
  readonly busy = input(false);
  readonly saved = output<FoodEntryInput>();
  readonly cancelled = output<void>();

  protected readonly inputValue = inputValue;
  protected readonly name = signal('');
  protected readonly kcal = signal('');
  protected readonly protein = signal('');
  protected readonly suggestions = signal<FoodItem[]>([]);

  protected readonly mealLabel = computed(
    () => MEALS.find((meal) => meal.id === this.meal())?.label ?? '',
  );

  /** kcal must be a whole number 0–5000; protein is optional. */
  protected readonly kcalNumber = computed(() => {
    const value = Number(this.kcal());
    return this.kcal().trim() !== '' && Number.isInteger(value) && value >= 0 && value <= 5000
      ? value
      : null;
  });

  protected readonly canSave = computed(
    () => this.name().trim().length > 0 && this.kcalNumber() !== null,
  );

  ngOnInit(): void {
    const entry = this.entry();
    if (entry) {
      this.name.set(entry.name);
      this.kcal.set(String(entry.kcal));
      this.protein.set(entry.proteinG === null ? '' : String(entry.proteinG));
    }
  }

  protected onNameInput(event: Event): void {
    const text = inputValue(event);
    this.name.set(text);
    if (text.trim().length < 2) {
      this.suggestions.set([]);
      return;
    }
    this.caloriesService.searchItems(text.trim()).subscribe({
      next: (items) => this.suggestions.set(items.slice(0, 5)),
      error: () => this.suggestions.set([]),
    });
  }

  protected pick(item: FoodItem): void {
    this.name.set(item.name);
    this.kcal.set(String(item.kcal));
    this.protein.set(item.proteinG === null ? '' : String(item.proteinG));
    this.suggestions.set([]);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const kcal = this.kcalNumber();
    if (!this.canSave() || kcal === null) return;
    const protein = this.protein().trim().replace(',', '.');
    this.saved.emit({
      date: this.date(),
      meal: this.meal(),
      name: this.name().trim(),
      kcal,
      proteinG: protein === '' ? null : Number(protein),
    });
  }
}
