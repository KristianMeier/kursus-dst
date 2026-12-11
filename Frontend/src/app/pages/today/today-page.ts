import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GamePanel } from '../../components/game-panel/game-panel';
import { Badge, GameState } from '../../services/game.service';
import { TodayHabit, TodayService } from '../../services/today.service';
import { apiErrorMessage } from '../../utils/api-error';
import { addDays, formatLongDate, todayString } from '../../utils/dates';

/** The front page: today's habits, the game panel and the celebration. */
@Component({
  selector: 'app-today-page',
  imports: [GamePanel, RouterLink],
  templateUrl: './today-page.html',
  styleUrl: './today-page.css',
})
export class TodayPage implements OnInit {
  private readonly todayService = inject(TodayService);

  protected readonly today = todayString();
  protected readonly yesterday = addDays(this.today, -1);

  /** The day being shown: today, or yesterday (you may check off one day back). */
  protected readonly date = signal(this.today);
  protected readonly habits = signal<TodayHabit[]>([]);
  protected readonly totalHabits = signal(0);
  protected readonly game = signal<GameState | null>(null);
  protected readonly loaded = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly newBadges = signal<Badge[]>([]);
  /** Habit ids with a request in progress, so a double tap does nothing. */
  protected readonly pending = signal<number[]>([]);

  protected readonly heading = computed(() => formatLongDate(this.date()));
  protected readonly isToday = computed(() => this.date() === this.today);
  protected readonly doneCount = computed(() => this.habits().filter((h) => h.done).length);
  protected readonly allDone = computed(
    () => this.habits().length > 0 && this.doneCount() === this.habits().length,
  );

  ngOnInit(): void {
    this.load();
  }

  protected showDay(date: string): void {
    this.date.set(date);
    this.newBadges.set([]);
    this.load();
  }

  protected load(): void {
    this.todayService.get(this.date()).subscribe({
      next: (response) => {
        this.habits.set(response.habits);
        this.totalHabits.set(response.totalHabits);
        this.game.set(response.game);
        this.loaded.set(true);
        this.error.set(null);
      },
      error: (err: unknown) => this.error.set(apiErrorMessage(err)),
    });
  }

  protected toggle(habit: TodayHabit): void {
    if (this.pending().includes(habit.id)) return;
    const date = this.date();
    const done = !habit.done;
    this.setDone(habit.id, done); // update at once – feels faster
    this.pending.update((ids) => [...ids, habit.id]);

    const finish = () => this.pending.update((ids) => ids.filter((id) => id !== habit.id));
    const onError = (err: unknown) => {
      this.setDone(habit.id, !done);
      this.error.set(apiErrorMessage(err));
      finish();
    };

    if (done) {
      this.todayService.checkIn(habit.id, date).subscribe({
        next: (response) => {
          this.game.set(response.game);
          if (response.newBadges.length > 0) this.newBadges.set(response.newBadges);
          finish();
        },
        error: onError,
      });
    } else {
      this.todayService.undo(habit.id, date).subscribe({
        next: (response) => {
          this.game.set(response.game);
          finish();
        },
        error: onError,
      });
    }
  }

  private setDone(habitId: number, done: boolean): void {
    this.habits.update((habits) => habits.map((h) => (h.id === habitId ? { ...h, done } : h)));
  }
}
