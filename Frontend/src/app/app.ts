import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HealthService } from './services/health.service';
import { SettingsService } from './services/settings.service';

type NavItem = { path: string; label: string; icon: string };

/** The app shell: top bar (bottom bar on narrow screens) and the current page. */
@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly health = inject(HealthService);
  private readonly settingsService = inject(SettingsService);
  protected readonly backendStatus = signal<'checking' | 'ok' | 'down'>('checking');

  /** The menu. "Kalorier" only shows while the beta feature is switched on. */
  protected readonly navItems = computed<NavItem[]>(() => {
    const items: NavItem[] = [
      { path: '/', label: 'I dag', icon: '✅' },
      { path: '/rejsen', label: 'Rejsen', icon: '🦊' },
      { path: '/statistik', label: 'Statistik', icon: '📊' },
    ];
    if (this.settingsService.settings().betaCalories) {
      items.push({ path: '/kalorier', label: 'Kalorier', icon: '🍽️' });
    }
    items.push({ path: '/indstillinger', label: 'Indstillinger', icon: '⚙️' });
    return items;
  });

  constructor() {
    this.health.check().subscribe({
      next: () => {
        this.backendStatus.set('ok');
        this.settingsService.load().subscribe();
      },
      error: () => this.backendStatus.set('down'),
    });
  }
}
