import { TestBed } from '@angular/core/testing';
import { JourneyPath } from './journey-path';

describe('JourneyPath', () => {
  it('draws 66 dots and colours the reached ones', async () => {
    const fixture = TestBed.createComponent(JourneyPath);
    fixture.componentRef.setInput('stage', 12);
    await fixture.whenStable();
    const svg = fixture.nativeElement as HTMLElement;
    expect(svg.querySelectorAll('circle').length).toBe(66);
    expect(svg.querySelectorAll('circle.reached').length).toBe(12);
    expect(svg.querySelector('svg')?.getAttribute('aria-label')).toBe('Rejsen: etape 12 af 66');
  });
});
