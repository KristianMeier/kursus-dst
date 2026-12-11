import { optionalText, requireBody, requireText, requireWeekdays } from './validators.ts';

export const MAX_ACTIVE_HABITS = 8;
export const MAX_HABIT_NAME_LENGTH = 40;

export type HabitInput = {
  name: string;
  emoji: string | null;
  weekdays: string;
};

export function validateHabitInput(body: unknown): HabitInput {
  const data = requireBody(body);
  return {
    name: requireText(data.name, 'Navnet', MAX_HABIT_NAME_LENGTH),
    emoji: optionalText(data.emoji, 'Emojien', 8),
    weekdays: requireWeekdays(data.weekdays),
  };
}
