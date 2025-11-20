import p5 from "p5";
import { MAX_VEL } from "./constants";

export class Boid {

  private p: p5;
  private boids: Boid[];
  private x: number;
  private y: number;
  private vx: number;
  private vy: number;

  constructor(p: p5, boids: Boid[]) {
    this.p = p;
    this.boids = boids;
    this.x = p.random(p.width);
    this.y = p.random(p.height);
    this.vx = p.random(-MAX_VEL, MAX_VEL);
    this.vy = p.random(-MAX_VEL, MAX_VEL);
  }

  separation(boids: Boid[]) {
  }

  alignment(boids: Boid[]) {
  }

  cohesion(boids: Boid[]) {
  }


}
