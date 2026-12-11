import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HabitForm } from '../../components/habit-form/habit-form';
import { Habit, HabitInput, HabitsService, MAX_HABITS } from '../../services/habits.service';
import { apiErrorMessage } from '../../utils/api-error';
import { describeWeekdays } from '../../utils/dates';

/** Create, edit and delete habits. */
@Component({
  selector: 'app-habits-page',
  imports: [HabitForm, RouterLink],
  templateUrl: './habits-page.html',
  styleUrl: './habits-page.css',
})
export class HabitsPage implements OnInit {
  private readonly habitsService = inject(HabitsService);
  private readonly route = inject(ActivatedRoute);

  protected readonly maxHabits = MAX_HABITS;
  protected readonly describeWeekdays = describeWeekdays;

  protected readonly habits = signal<Habit[]>([]);
  protected readonly loaded = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  /** 'new' while creating, a habit while editing, null when the form is closed. */
  protected readonly editing = signal<Habit | 'new' | null>(null);

  ngOnInit(): void {
    this.load();
    // "Opret din første vane" on the today page links here with ?ny=1
    if (this.route.snapshot.queryParamMap.has('ny')) this.editing.set('new');
  }

  protected load(): void {
    this.habitsService.list().subscribe({
      next: (habits) => {
        this.habits.set(habits);
        this.loaded.set(true);
      },
      error: (err: unknown) => this.error.set(apiErrorMessage(err)),
    });
  }

  protected editedHabit(): Habit | null {
    const editing = this.editing();
    return editing === 'new' ? null : editing;
  }

  protected save(input: HabitInput): void {
    const editing = this.editing();
    if (editing === null) return;
    this.busy.set(true);
    this.error.set(null);
    const request =
      editing === 'new'
        ? this.habitsService.create(input)
        : this.habitsService.update(editing.id, input);
    request.subscribe({
      next: () => {
        this.busy.set(false);
        this.editing.set(null);
        this.load();
      },
      error: (err: unknown) => {
        this.busy.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }

  protected remove(habit: Habit): void {
    const ok = confirm(`Slet "${habit.name}"? Alle afkrydsninger for vanen bliver også slettet.`);
    if (!ok) return;
    this.habitsService.delete(habit.id).subscribe({
      next: () => this.load(),
      error: (err: unknown) => this.error.set(apiErrorMessage(err)),
    });
  }
}
