import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CaloriesPage } from './calories-page';
import { CalorieDay } from '../../services/calories.service';
import { todayString } from '../../utils/dates';

describe('CaloriesPage', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CaloriesPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  function day(totalKcal: number, goal: number | null): CalorieDay {
    return {
      date: todayString(),
      entries: [
        {
          id: 1,
          date: todayString(),
          meal: 'lunch',
          name: 'Rugbrød',
          kcal: totalKcal,
          proteinG: null,
          createdAt: '',
        },
      ],
      totalKcal,
      totalProteinG: 0,
      goal,
    };
  }

  async function render(response: CalorieDay) {
    const fixture = TestBed.createComponent(CaloriesPage);
    fixture.detectChanges();
    http.expectOne((req) => req.url === '/api/calories/entries').flush(response);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows going over the goal in neutral words', async () => {
    const element = await render(day(2120, 2000));
    expect(element.textContent).toContain('120 kcal over målet');
    expect(element.textContent).toContain('Kalorietælleren er ikke medicinsk rådgivning.');
  });

  it('shows the four meals and the entries', async () => {
    const element = await render(day(400, null));
    const headings = [...element.querySelectorAll('h2')].map((h) => h.textContent?.trim());
    expect(headings).toEqual(['Morgenmad', 'Frokost', 'Aftensmad', 'Mellemmåltider']);
    expect(element.textContent).toContain('Rugbrød');
    expect(element.textContent).toContain('Sæt et dagligt kaloriemål');
  });
});
