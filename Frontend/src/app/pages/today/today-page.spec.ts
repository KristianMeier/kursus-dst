import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TodayPage } from './today-page';
import { GameState } from '../../services/game.service';
import { TodayResponse } from '../../services/today.service';
import { todayString } from '../../utils/dates';

const game: GameState = {
  totalXp: 0,
  level: 1,
  xpIntoLevel: 0,
  xpForNextLevel: 50,
  streak: 0,
  bestStreak: 0,
  freezes: 0,
  stage: 0,
  totalCheckins: 0,
  badges: [],
  today: { planned: 1, done: 0, allDone: false },
  nextMilestone: { label: 'Halvvejs', daysLeft: 33 },
};

function todayResponse(habits: TodayResponse['habits']): TodayResponse {
  return { date: todayString(), habits, totalHabits: habits.length, game };
}

describe('TodayPage', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TodayPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('shows the empty state when there are no habits', async () => {
    const fixture = TestBed.createComponent(TodayPage);
    fixture.detectChanges();
    http.expectOne((req) => req.url === '/api/today').flush(todayResponse([]));
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Du har ingen vaner endnu');
    expect(text).toContain('Opret din første vane');
  });

  it('checks a habit off, shows the celebration and the new badge', async () => {
    const fixture = TestBed.createComponent(TodayPage);
    fixture.detectChanges();
    const habit = {
      id: 1,
      name: 'Gå en tur',
      emoji: '🚶',
      weekdays: '1234567',
      createdAt: '2026-01-01',
      archivedAt: null,
      done: false,
    };
    http.expectOne((req) => req.url === '/api/today').flush(todayResponse([habit]));
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('button.habit')?.click();
    const request = http.expectOne('/api/checkins');
    expect(request.request.body).toEqual({ habitId: 1, date: todayString() });
    request.flush({
      game: { ...game, totalXp: 25, today: { planned: 1, done: 1, allDone: true } },
      newBadges: [{ id: 'first-step', name: 'Første skridt', emoji: '👣', description: '' }],
    });
    await fixture.whenStable();

    expect(element.querySelector('button.habit')?.getAttribute('aria-pressed')).toBe('true');
    expect(element.textContent).toContain('Alle dagens vaner er klaret!');
    expect(element.textContent).toContain('Nyt badge: Første skridt');
  });
});
