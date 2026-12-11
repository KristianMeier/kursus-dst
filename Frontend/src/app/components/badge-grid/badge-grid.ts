import { Component, input } from '@angular/core';
import { Badge } from '../../services/game.service';

/** All badges: earned ones in colour, the rest grey with a hint on how to get them. */
@Component({
  selector: 'app-badge-grid',
  template: `
    <ul class="badges">
      @for (badge of badges(); track badge.id) {
        <li class="badge" [class.earned]="badge.earned">
          <span class="emoji" aria-hidden="true">{{ badge.emoji }}</span>
          <strong>{{ badge.name }}</strong>
          <span class="small">{{ badge.earned ? 'Optjent ✓' : badge.description }}</span>
        </li>
      }
    </ul>
  `,
  styleUrl: './badge-grid.css',
})
export class BadgeGrid {
  readonly badges = input.required<(Badge & { earned: boolean })[]>();
}
