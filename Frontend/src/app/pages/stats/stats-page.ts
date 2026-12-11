import { Component, OnInit, inject, signal } from '@angular/core';
import { BadgeGrid } from '../../components/badge-grid/badge-grid';
import { Heatmap } from '../../components/heatmap/heatmap';
import { Stats, StatsService } from '../../services/stats.service';
import { apiErrorMessage } from '../../utils/api-error';
import { formatNumber, todayString } from '../../utils/dates';

/** Heatmap, key numbers and badges. */
@Component({
  selector: 'app-stats-page',
  imports: [Heatmap, BadgeGrid],
  templateUrl: './stats-page.html',
  styleUrl: './stats-page.css',
})
export class StatsPage implements OnInit {
  private readonly statsService = inject(StatsService);

  protected readonly formatNumber = formatNumber;
  protected readonly stats = signal<Stats | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.statsService.get(todayString()).subscribe({
      next: (stats) => this.stats.set(stats),
      error: (err: unknown) => this.error.set(apiErrorMessage(err)),
    });
  }

  protected earnedCount(stats: Stats): number {
    return stats.badges.filter((badge) => badge.earned).length;
  }
}
