import { Component, inject, signal } from '@angular/core';
import { AdminService } from '../../services/admin.service';
import { HealthService } from '../../services/health.service';
import { SettingsService } from '../../services/settings.service';
import { apiErrorMessage } from '../../utils/api-error';
import { inputChecked, inputValue } from '../../utils/dom';

/** Beta features, demo data, reset and export. */
@Component({
  selector: 'app-settings-page',
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.css',
})
export class SettingsPage {
  private readonly settingsService = inject(SettingsService);
  private readonly adminService = inject(AdminService);
  private readonly health = inject(HealthService);

  protected readonly settings = this.settingsService.settings;
  protected readonly exportUrl = this.adminService.exportUrl;
  protected readonly inputValue = inputValue;
  protected readonly inputChecked = inputChecked;

  protected readonly backendOk = signal<boolean | null>(null);
  protected readonly message = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly resetText = signal('');
  protected readonly busy = signal(false);

  constructor() {
    this.settingsService.load().subscribe({ error: (err: unknown) => this.showError(err) });
    this.health.check().subscribe({
      next: () => this.backendOk.set(true),
      error: () => this.backendOk.set(false),
    });
  }

  protected setBetaCalories(on: boolean): void {
    this.settingsService.save({ betaCalories: on }).subscribe({
      next: () =>
        this.showMessage(on ? 'Kalorietælleren er slået til.' : 'Kalorietælleren er slået fra.'),
      error: (err: unknown) => this.showError(err),
    });
  }

  protected loadDemoData(): void {
    if (!confirm('Demo-data erstatter alle dine nuværende data. Vil du fortsætte?')) return;
    this.busy.set(true);
    this.adminService.loadDemoData().subscribe({
      next: () => {
        this.busy.set(false);
        this.settingsService.load().subscribe();
        this.showMessage('Demo-data er indlæst. Gå til "I dag" for at se dem.');
      },
      error: (err: unknown) => this.showError(err),
    });
  }

  protected resetAll(event: Event): void {
    event.preventDefault();
    if (this.resetText() !== 'NULSTIL') return;
    this.busy.set(true);
    this.adminService.resetAll(this.resetText()).subscribe({
      next: () => {
        this.busy.set(false);
        this.resetText.set('');
        this.settingsService.load().subscribe();
        this.showMessage('Alle data er slettet.');
      },
      error: (err: unknown) => this.showError(err),
    });
  }

  private showMessage(text: string): void {
    this.error.set(null);
    this.message.set(text);
  }

  private showError(err: unknown): void {
    this.busy.set(false);
    this.message.set(null);
    this.error.set(apiErrorMessage(err));
  }
}
