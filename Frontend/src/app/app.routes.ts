import { Routes } from '@angular/router';
import { CaloriesPage } from './pages/calories/calories-page';
import { caloriesGuard } from './pages/calories/calories.guard';
import { HabitsPage } from './pages/habits/habits-page';
import { JourneyPage } from './pages/journey/journey-page';
import { SettingsPage } from './pages/settings/settings-page';
import { StatsPage } from './pages/stats/stats-page';
import { TodayPage } from './pages/today/today-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: TodayPage, title: 'I dag – Vanerejsen' },
  { path: 'vaner', component: HabitsPage, title: 'Mine vaner – Vanerejsen' },
  { path: 'rejsen', component: JourneyPage, title: 'Rejsen – Vanerejsen' },
  { path: 'statistik', component: StatsPage, title: 'Statistik – Vanerejsen' },
  {
    path: 'kalorier',
    component: CaloriesPage,
    canActivate: [caloriesGuard],
    title: 'Kalorier – Vanerejsen',
  },
  { path: 'indstillinger', component: SettingsPage, title: 'Indstillinger – Vanerejsen' },
  { path: '**', redirectTo: '' },
];
