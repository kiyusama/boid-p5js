import p5 from "p5";
import type { Boid } from "./Boid";

export function draw(p: p5, boids: Boid[]) {
  p.background(200);
  p.ellipse(p.width / 2, p.height / 2, 120, 120);
}
