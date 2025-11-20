import p5 from "p5";
import { MAX_VEL, PERCEPT_DIST_SQ } from "./constants";

export class Boid {

  private p: p5;
  private x: number;
  private y: number;
  private vx: number;
  private vy: number;

  constructor(p: p5) {
    this.p = p;
    this.x = p.random(p.width);
    this.y = p.random(p.height);
    this.vx = p.random(-MAX_VEL, MAX_VEL);
    this.vy = p.random(-MAX_VEL, MAX_VEL);
  }

  get pos() {
    return { x: this.x, y: this.y };
  }

  get vel() {
    return { x: this.vx, y: this.vy };
  }

  //分離作用
  separation(boids: Boid[]) {
    let totalX = 0;
    let totalY = 0;
    let boidCount = 0;

    for (const boid of boids) {

      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外または自身はスキップ
      if (distanceSq > PERCEPT_DIST_SQ || distanceSq === 0) {
        continue;
      }

      totalX += dx / distanceSq;
      totalY += dy / distanceSq;
      boidCount++;
    }
    //平均を取る
    if (boidCount !== 0) {
      totalX /= boidCount;
      totalY /= boidCount;
    }

    return { x: totalX, y: totalY };
  }

  alignment(boids: Boid[]) {
    let totalX = 0;
    let totalY = 0;
    let boidCount = 0;

    for (const boid of boids) {

      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外または自身はスキップ
      if (distanceSq > PERCEPT_DIST_SQ || distanceSq === 0) {
        continue;
      }

      totalX += boid.vel.x;
      totalY += boid.vel.y;
      boidCount++;
    }
    //平均を取る
    if (boidCount !== 0) {
      totalX /= boidCount;
      totalY /= boidCount;
    }

    return { x: totalX, y: totalY };
  }

  //cohesion(boids: Boid[]) {
  //}


}
