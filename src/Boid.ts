import p5 from "p5";

export class Boid {

  //最高速度
  static MAX_VEL: number = 4;

  private p: p5;
  private x: number;
  private y: number;
  private vx: number;
  private vy: number;

  constructor(p: p5) {
    this.p = p;
    this.x = p.random(p.width);
    this.y = p.random(p.height);
    this.vx = p.random(-Boid.MAX_VEL, Boid.MAX_VEL);
    this.vy = p.random(-Boid.MAX_VEL, Boid.MAX_VEL);
  }
}
