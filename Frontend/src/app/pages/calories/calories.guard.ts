import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { SettingsService } from '../../services/settings.service';

/** The calorie page is only reachable while the beta feature is switched on. */
export const caloriesGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(SettingsService)
    .load()
    .pipe(
      map((settings) => settings.betaCalories || router.parseUrl('/')),
      catchError(() => of(router.parseUrl('/'))),
    );
};
