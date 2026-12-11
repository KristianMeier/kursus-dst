// Small home-made validation helpers. Each one returns a clean value or throws a
// VALIDATION_ERROR with a Danish message that the frontend can show directly.

import { isValidDate } from '../game/dates.ts';
import { validationError } from './errors.ts';

/** The request body as a plain object (express.json() gives `unknown` shapes). */
export function requireBody(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw validationError('Forespørgslen mangler data.');
  }
  return body as Record<string, unknown>;
}

export function requireText(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw validationError(`${label} skal udfyldes.`);
  }
  const text = value.trim();
  if (text.length > maxLength) {
    throw validationError(`${label} må højst være ${maxLength} tegn.`);
  }
  return text;
}

export function optionalText(value: unknown, label: string, maxLength: number): string | null {
  if (value === undefined || value === null || value === '') return null;
  return requireText(value, label, maxLength);
}

export function requireInteger(value: unknown, label: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw validationError(`${label} skal være et helt tal.`);
  }
  if (value < min || value > max) {
    throw validationError(`${label} skal være mellem ${min} og ${max}.`);
  }
  return value;
}

export function optionalNumber(
  value: unknown,
  label: string,
  min: number,
  max: number,
): number | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw validationError(`${label} skal være et tal.`);
  }
  if (value < min || value > max) {
    throw validationError(`${label} skal være mellem ${min} og ${max}.`);
  }
  return value;
}

export function requireDate(value: unknown, label = 'Datoen'): string {
  if (typeof value !== 'string' || !isValidDate(value)) {
    throw validationError(`${label} skal have formatet ÅÅÅÅ-MM-DD.`);
  }
  return value;
}

/** Route and query ids arrive as text, e.g. '12'. */
export function requireId(value: unknown, label = 'Id'): number {
  const id = typeof value === 'string' ? Number(value) : value;
  if (typeof id !== 'number' || !Number.isInteger(id) || id < 1) {
    throw validationError(`${label} er ugyldigt.`);
  }
  return id;
}

/** Weekdays as digits 1–7 (1 = Monday). Returns them sorted without duplicates, e.g. '135'. */
export function requireWeekdays(value: unknown): string {
  if (typeof value !== 'string' || !/^[1-7]+$/.test(value)) {
    throw validationError('Vælg mindst én ugedag.');
  }
  return [...new Set(value)].sort().join('');
}

export function requireOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  label: string,
): T {
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    throw validationError(`${label} er ugyldig.`);
  }
  return value as T;
}
