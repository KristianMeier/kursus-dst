import { Component, computed, input } from '@angular/core';

type Point = { x: number; y: number };
type Dot = Point & { stage: number; reached: boolean; milestone: string | null };
type Segment = { d: string; reached: boolean };

const STAGES = 66;
const PER_ROW = 11;
const STEP_X = 30;
const STEP_Y = 64;
const MARGIN_X = 20;
const MARGIN_TOP = 40;

/**
 * The journey drawn as SVG: 66 dots on a winding path, 11 per row,
 * left-to-right then right-to-left. Reached stages are green and the fox stands on the current one.
 */
@Component({
  selector: 'app-journey-path',
  templateUrl: './journey-path.html',
  styleUrl: './journey-path.css',
})
export class JourneyPath {
  /** Current stage, 0–66. */
  readonly stage = input.required<number>();

  protected readonly width = MARGIN_X * 2 + STEP_X * (PER_ROW - 1);
  protected readonly height = MARGIN_TOP + STEP_Y * (STAGES / PER_ROW - 1) + 30;

  private readonly points = computed<Point[]>(() =>
    Array.from({ length: STAGES }, (_, index) => {
      const row = Math.floor(index / PER_ROW);
      const column = index % PER_ROW;
      const leftToRight = row % 2 === 0;
      const x = MARGIN_X + STEP_X * (leftToRight ? column : PER_ROW - 1 - column);
      return { x, y: MARGIN_TOP + STEP_Y * row };
    }),
  );

  protected readonly dots = computed<Dot[]>(() =>
    this.points().map((point, index) => {
      const stage = index + 1;
      return {
        ...point,
        stage,
        reached: stage <= this.stage(),
        milestone: stage === STAGES / 2 ? '⛰️' : stage === STAGES ? '🏁' : null,
      };
    }),
  );

  /** One path piece between each pair of neighbouring dots. Row changes are drawn as curves. */
  protected readonly segments = computed<Segment[]>(() => {
    const points = this.points();
    const segments: Segment[] = [];
    for (let i = 1; i < points.length; i++) {
      const from = points[i - 1];
      const to = points[i];
      let d = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
      if (from.y !== to.y) {
        // Turn at the edge: bulge outwards to the side of the screen.
        const bulge = from.x < this.width / 2 ? -MARGIN_X * 1.2 : MARGIN_X * 1.2;
        d = `M ${from.x} ${from.y} C ${from.x + bulge} ${from.y}, ${to.x + bulge} ${to.y}, ${to.x} ${to.y}`;
      }
      segments.push({ d, reached: i + 1 <= this.stage() });
    }
    return segments;
  });

  /** Where the fox stands: on the current stage, or at the start before the first stage. */
  protected readonly fox = computed<Point>(() => {
    const index = Math.max(0, Math.min(this.stage(), STAGES) - 1);
    return this.points()[index];
  });
}
