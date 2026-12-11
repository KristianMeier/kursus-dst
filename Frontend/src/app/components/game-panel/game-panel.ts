import { Component, computed, input } from '@angular/core';
import { GameState } from '../../services/game.service';

/** Level, XP bar, streak, freeze days and today's progress. */
@Component({
  selector: 'app-game-panel',
  templateUrl: './game-panel.html',
  styleUrl: './game-panel.css',
})
export class GamePanel {
  readonly game = input.required<GameState>();

  protected readonly xpPercent = computed(() => {
    const game = this.game();
    return Math.round((game.xpIntoLevel / game.xpForNextLevel) * 100);
  });
}
