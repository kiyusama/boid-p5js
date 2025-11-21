import p5 from "p5";
import type { Boid } from "./Boid";

export function draw(p: p5, boids: Boid[]) {
  p.background(0);

  for (const boid of boids) {
    boid.calcTotalForce(boids);
    boid.update();
    boid.render();
  }

  p.mousePressed = () => {
    for (const boid of boids) {
      boid.scatter(p.mouseX, p.mouseY);
    }
  }
}
