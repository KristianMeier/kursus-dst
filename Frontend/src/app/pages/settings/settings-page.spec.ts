import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SettingsPage } from './settings-page';
import { SettingsService } from '../../services/settings.service';

describe('SettingsPage', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function setup() {
    const fixture = TestBed.createComponent(SettingsPage);
    http.expectOne('/api/settings').flush({ betaCalories: false, caloriesGoal: null });
    http.expectOne('/api/health').flush({ ok: true });
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('shows that the backend answers', async () => {
    const { element } = await setup();
    expect(element.textContent).toContain('Backend svarer ✓');
  });

  it('switches the calorie beta feature on', async () => {
    const { fixture, element } = await setup();
    element.querySelector<HTMLInputElement>('input[role=switch]')?.click();
    const request = http.expectOne('/api/settings');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ betaCalories: true });
    request.flush({ betaCalories: true, caloriesGoal: null });
    await fixture.whenStable();
    expect(TestBed.inject(SettingsService).settings().betaCalories).toBe(true);
  });

  it('only allows reset after typing NULSTIL', async () => {
    const { fixture, element } = await setup();
    const button = element.querySelector<HTMLButtonElement>('.danger-zone button');
    expect(button?.disabled).toBe(true);
    const input = element.querySelector<HTMLInputElement>('#reset-confirm');
    if (!input) throw new Error('missing input');
    input.value = 'NULSTIL';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(button?.disabled).toBe(false);
    button?.click();
    expect(http.expectOne('/api/admin/reset').request.body).toEqual({ confirm: 'NULSTIL' });
  });
});
