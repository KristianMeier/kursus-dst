import type { Settings } from '../db/settings-repository.ts';
import { validationError } from './errors.ts';
import { optionalNumber, requireBody } from './validators.ts';

export function validateSettingsInput(body: unknown): Partial<Settings> {
  const data = requireBody(body);
  const changes: Partial<Settings> = {};

  if (data.betaCalories !== undefined) {
    if (typeof data.betaCalories !== 'boolean') {
      throw validationError('Beta-indstillingen skal være til eller fra.');
    }
    changes.betaCalories = data.betaCalories;
  }

  if (data.caloriesGoal !== undefined) {
    const goal = optionalNumber(data.caloriesGoal, 'Kaloriemålet', 500, 10000);
    if (goal !== null && !Number.isInteger(goal)) {
      throw validationError('Kaloriemålet skal være et helt tal.');
    }
    changes.caloriesGoal = goal;
  }

  return changes;
}
