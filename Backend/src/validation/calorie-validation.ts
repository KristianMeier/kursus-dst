import {
  optionalNumber,
  requireBody,
  requireDate,
  requireInteger,
  requireOneOf,
  requireText,
} from './validators.ts';

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type Meal = (typeof MEALS)[number];

export type FoodItemInput = {
  name: string;
  kcal: number;
  proteinG: number | null;
};

export type FoodEntryInput = FoodItemInput & {
  date: string;
  meal: Meal;
};

export function validateFoodItemInput(body: unknown): FoodItemInput {
  const data = requireBody(body);
  return {
    name: requireText(data.name, 'Navnet', 60),
    kcal: requireInteger(data.kcal, 'Kalorier', 0, 5000),
    proteinG: optionalNumber(data.proteinG, 'Protein', 0, 500),
  };
}

export function validateFoodEntryInput(body: unknown): FoodEntryInput {
  const data = requireBody(body);
  return {
    ...validateFoodItemInput(data),
    date: requireDate(data.date),
    meal: requireOneOf(data.meal, MEALS, 'Måltidet'),
  };
}
