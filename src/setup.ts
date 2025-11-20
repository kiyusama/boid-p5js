import p5 from "p5";
import { Boid } from "./Boid";
import { NUM_BOIDS } from "./constants";

export function setup(p: p5, boids: Boid[]) {
  p.createCanvas(p.windowWidth, p.windowHeight);

  //boid配列を生成
  for (let i = 0; i < NUM_BOIDS; i++) {
    boids.push(new Boid(p));
  };
}
