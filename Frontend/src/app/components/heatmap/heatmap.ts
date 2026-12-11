import { Component, input } from '@angular/core';
import { HeatmapDay } from '../../services/stats.service';
import { WEEKDAY_NAMES, formatShortDate } from '../../utils/dates';

/** Calendar heatmap: 8 columns (weeks) × 7 rows (Monday–Sunday). */
@Component({
  selector: 'app-heatmap',
  templateUrl: './heatmap.html',
  styleUrl: './heatmap.css',
})
export class Heatmap {
  readonly days = input.required<HeatmapDay[]>();

  protected readonly weekdayNames = WEEKDAY_NAMES;

  /** CSS class for the colour: level-0 (nothing done) … level-3 (everything done). */
  protected levelClass(day: HeatmapDay): string {
    if (day.future) return 'future';
    if (day.ratio === null) return 'nothing-planned';
    if (day.ratio === 0) return 'level-0';
    if (day.ratio < 0.5) return 'level-1';
    if (day.ratio < 1) return 'level-2';
    return 'level-3';
  }

  protected describe(day: HeatmapDay): string {
    const date = formatShortDate(day.date);
    if (day.future) return `${date}: endnu ikke`;
    if (day.ratio === null) return `${date}: ingen vaner planlagt`;
    return `${date}: ${day.done} af ${day.planned} vaner`;
  }
}
