import { Component, OnInit, inject, signal } from '@angular/core';
import { JourneyPath } from '../../components/journey-path/journey-path';
import { GameService, GameState } from '../../services/game.service';
import { apiErrorMessage } from '../../utils/api-error';
import { todayString } from '../../utils/dates';

/** The journey: 66 stages, one per day with at least one check-in. */
@Component({
  selector: 'app-journey-page',
  imports: [JourneyPath],
  templateUrl: './journey-page.html',
  styleUrl: './journey-page.css',
})
export class JourneyPage implements OnInit {
  private readonly gameService = inject(GameService);

  protected readonly game = signal<GameState | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.gameService.get(todayString()).subscribe({
      next: (game) => this.game.set(game),
      error: (err: unknown) => this.error.set(apiErrorMessage(err)),
    });
  }
}
