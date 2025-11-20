import p5 from "p5";
import { setup } from "./setup";
import { draw } from "./draw";
import { Boid } from "./Boid";

new p5((p: p5) => {

  const boids: Boid[] = [];

  p.setup = () => setup(p, boids);
  p.draw = () => draw(p, boids);
});
