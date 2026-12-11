import { Component, computed, input, output, signal, OnInit } from '@angular/core';
import { HABIT_EMOJIS, Habit, HabitInput } from '../../services/habits.service';
import { WEEKDAY_NAMES } from '../../utils/dates';
import { inputValue } from '../../utils/dom';

/** Form for creating or editing a habit. Emits `saved` with the input, or `cancelled`. */
@Component({
  selector: 'app-habit-form',
  templateUrl: './habit-form.html',
  styleUrl: './habit-form.css',
})
export class HabitForm implements OnInit {
  /** The habit being edited, or null when creating a new one. */
  readonly habit = input<Habit | null>(null);
  readonly busy = input(false);
  readonly saved = output<HabitInput>();
  readonly cancelled = output<void>();

  protected readonly inputValue = inputValue;
  protected readonly emojis = HABIT_EMOJIS;
  protected readonly weekdayNames = WEEKDAY_NAMES;
  protected readonly maxNameLength = 40;

  protected readonly name = signal('');
  protected readonly emoji = signal<string | null>(null);
  protected readonly everyDay = signal(true);
  /** Selected weekdays when not every day, e.g. '135'. */
  protected readonly selectedDays = signal('');

  protected readonly canSave = computed(
    () => this.name().trim().length > 0 && (this.everyDay() || this.selectedDays().length > 0),
  );

  ngOnInit(): void {
    const habit = this.habit();
    if (habit) {
      this.name.set(habit.name);
      this.emoji.set(habit.emoji);
      this.everyDay.set(habit.weekdays === '1234567');
      this.selectedDays.set(habit.weekdays === '1234567' ? '' : habit.weekdays);
    }
  }

  protected isDaySelected(day: number): boolean {
    return this.selectedDays().includes(String(day));
  }

  protected toggleDay(day: number): void {
    const digit = String(day);
    const days = this.selectedDays();
    const next = days.includes(digit) ? days.replace(digit, '') : days + digit;
    this.selectedDays.set([...next].sort().join(''));
  }

  protected toggleEmoji(emoji: string): void {
    this.emoji.set(this.emoji() === emoji ? null : emoji);
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.canSave()) return;
    this.saved.emit({
      name: this.name().trim(),
      emoji: this.emoji(),
      weekdays: this.everyDay() ? '1234567' : this.selectedDays(),
    });
  }
}
