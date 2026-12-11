import { TestBed } from '@angular/core/testing';
import { HabitForm } from './habit-form';
import { HabitInput } from '../../services/habits.service';

describe('HabitForm', () => {
  function setup() {
    const fixture = TestBed.createComponent(HabitForm);
    const element = fixture.nativeElement as HTMLElement;
    const saved: HabitInput[] = [];
    fixture.componentInstance.saved.subscribe((input) => saved.push(input));
    return { fixture, element, saved };
  }

  function typeName(element: HTMLElement, text: string): void {
    const input = element.querySelector<HTMLInputElement>('#habit-name');
    if (!input) throw new Error('name field missing');
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  it('cannot be saved without a name', async () => {
    const { fixture, element } = setup();
    await fixture.whenStable();
    const save = element.querySelector<HTMLButtonElement>('button[type=submit]');
    expect(save?.disabled).toBe(true);
  });

  it('emits name, emoji and every day by default', async () => {
    const { fixture, element, saved } = setup();
    await fixture.whenStable();
    typeName(element, '  Gå en tur ');
    element.querySelector<HTMLButtonElement>('.emoji-button')?.click();
    await fixture.whenStable();
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    expect(saved).toEqual([{ name: 'Gå en tur', emoji: '💧', weekdays: '1234567' }]);
  });

  it('emits the chosen weekdays', async () => {
    const { fixture, element, saved } = setup();
    await fixture.whenStable();
    typeName(element, 'Læs');
    element.querySelectorAll<HTMLInputElement>('input[type=radio]')[1].click();
    await fixture.whenStable();
    const days = element.querySelectorAll<HTMLButtonElement>('.day-button');
    days[4].click(); // Friday
    days[0].click(); // Monday
    await fixture.whenStable();
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    expect(saved[0].weekdays).toBe('15');
  });
});
