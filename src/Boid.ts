import p5 from "p5";
import { MAX_VEL, PERCEPT_DIST_SQ } from "./constants";

export class Boid {

  private p: p5;
  private x: number;
  private y: number;
  private vx: number;
  private vy: number;
  private ax: number;
  private ay: number;

  constructor(p: p5) {
    this.p = p;
    this.x = p.random(p.width);
    this.y = p.random(p.height);
    this.vx = p.random(-MAX_VEL, MAX_VEL);
    this.vy = p.random(-MAX_VEL, MAX_VEL);
    this.ax = 0;
    this.ay = 0;
  }

  get pos() {
    return { x: this.x, y: this.y };
  }

  get vel() {
    return { x: this.vx, y: this.vy };
  }

  //分離作用
  separation(boids: Boid[]) {
    let steerX = 0;
    let steerY = 0;
    let boidCount = 0;

    for (const boid of boids) {

      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外または自身はスキップ
      if (distanceSq > PERCEPT_DIST_SQ || distanceSq === 0) {
        continue;
      }

      steerX += dx / distanceSq;
      steerY += dy / distanceSq;
      boidCount++;
    }
    //平均を取る
    if (boidCount !== 0) {
      steerX /= boidCount;
      steerY /= boidCount;
    }

    return { x: steerX, y: steerY };
  }

  //整列作用
  alignment(boids: Boid[]) {
    let steerX = 0;
    let steerY = 0;
    let boidCount = 0;

    for (const boid of boids) {

      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外または自身はスキップ
      if (distanceSq > PERCEPT_DIST_SQ || boid === this) {
        continue;
      }

      steerX += boid.vel.x;
      steerY += boid.vel.y;
      boidCount++;
    }
    //平均を取る
    if (boidCount !== 0) {
      steerX /= boidCount;
      steerY /= boidCount;
    }

    return { x: steerX, y: steerY };
  }

  //結合作用
  cohesion(boids: Boid[]) {
    let totalX = 0;
    let totalY = 0;
    let boidCount = 0;

    for (const boid of boids) {

      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外はスキップ
      if (distanceSq > PERCEPT_DIST_SQ) {
        continue;
      }

      totalX += boid.pos.x;
      totalY += boid.pos.y;
      boidCount++;
    }
    //重心
    if (boidCount !== 0) {
      totalX /= boidCount;
      totalY /= boidCount;
    }

    const steerX = totalX - this.x;
    const steerY = totalY - this.y;

    return { x: steerX, y: steerY };
  }

  //合力の計算
  calcTotalForce(boids: Boid[]) {
    const sepF = this.separation(boids);
    const aliF = this.alignment(boids);
    const cohF = this.cohesion(boids);

    this.ax = sepF.x + aliF.x + cohF.x;
    this.ay = sepF.y + aliF.y + cohF.y;
  }

  //画面端で反対側へ
  wrapEdge() {
    const w = this.p.width;
    const h = this.p.height;

    if (this.x > w) this.x = 0;
    if (this.x < 0) this.x = w;
    if (this.y > h) this.y = 0;
    if (this.y < 0) this.y = h;
  }

  update() {
    //速度の更新
    this.vx += this.ax;
    this.vy += this.ay;

    //座標の更新
    this.x += this.vx;
    this.y += this.vy;

    this.wrapEdge();

    this.ax = 0;
    this.ay = 0;
  }

  render() {
    this.p.ellipse(this.x, this.y, 20, 20);
  }
}
