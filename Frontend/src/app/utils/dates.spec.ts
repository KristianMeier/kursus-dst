import { addDays, describeWeekdays, formatLongDate, formatNumber, todayString } from './dates';

describe('date helpers', () => {
  it('formats a long Danish date with a capital letter', () => {
    expect(formatLongDate('2026-12-02')).toBe('Onsdag 2. december');
  });

  it('adds days across months', () => {
    expect(addDays('2026-11-30', 2)).toBe('2026-12-02');
  });

  it('gives today as YYYY-MM-DD in local time', () => {
    expect(todayString(new Date(2026, 11, 2, 23, 30))).toBe('2026-12-02');
  });

  it('describes weekdays in Danish', () => {
    expect(describeWeekdays('1234567')).toBe('Hver dag');
    expect(describeWeekdays('12345')).toBe('Man–fre');
    expect(describeWeekdays('135')).toBe('Man, ons, fre');
  });

  it('formats numbers the Danish way', () => {
    expect(formatNumber(1250)).toBe('1.250');
  });
});
