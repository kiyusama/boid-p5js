import p5 from "p5";
import { ALI_PERCEPT_DIST_SQ, ALI_WEIGHT, COH_PERCEPT_DIST_SQ, COH_WEIGHT, MAX_FORCE, MAX_VEL, SEP_PERCEPT_DIST_SQ, SEP_WEIGHT } from "./constants";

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
    let targetVX = 0;
    let targetVY = 0;
    let boidCount = 0;

    for (const boid of boids) {

      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外または自身はスキップ
      if (distanceSq > SEP_PERCEPT_DIST_SQ || boid === this) {
        continue;
      }

      targetVX += dx / distanceSq;
      targetVY += dy / distanceSq;
      boidCount++;
    }
    //平均を取る
    if (boidCount === 0) {
      return { x: 0, y: 0 }
    }
    targetVX /= boidCount;
    targetVY /= boidCount;

    //正規化
    const len = Math.hypot(targetVX, targetVY);
    targetVX = (targetVX / len) * MAX_VEL;
    targetVY = (targetVY / len) * MAX_VEL;

    let steerX = targetVX - this.vx;
    let steerY = targetVY - this.vy;

    //力の制限
    const steerLen = Math.hypot(steerX, steerY);
    if (steerLen > MAX_FORCE && steerLen > 0) {
      steerX = (steerX / steerLen) * MAX_FORCE;
      steerY = (steerY / steerLen) * MAX_FORCE;
    }

    return { x: steerX, y: steerY };
  }

  //整列作用
  alignment(boids: Boid[]) {
    let avgVX = 0;
    let avgVY = 0;
    let boidCount = 0;

    for (const boid of boids) {
      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外または自身はスキップ
      if (distanceSq > ALI_PERCEPT_DIST_SQ || boid === this) {
        continue;
      }

      avgVX += boid.vel.x;
      avgVY += boid.vel.y;
      boidCount++;
    }

    //平均を取る
    if (boidCount === 0) {
      return { x: 0, y: 0 };
    }
    avgVX /= boidCount;
    avgVY /= boidCount;


    //正規化
    const len = Math.hypot(avgVX, avgVY);
    avgVX = (avgVX / len) * MAX_VEL;
    avgVY = (avgVY / len) * MAX_VEL;

    let steerX = avgVX - this.vx;
    let steerY = avgVY - this.vy;

    //力の制限
    const steerLen = Math.hypot(steerX, steerY);
    if (steerLen > MAX_FORCE && steerLen > 0) {
      steerX = (steerX / steerLen) * MAX_FORCE;
      steerY = (steerY / steerLen) * MAX_FORCE;
    }

    return { x: steerX, y: steerY };
  }

  //結合作用
  cohesion(boids: Boid[]) {
    let avgX = 0;
    let avgY = 0;
    let avgVX = 0;
    let avgVY = 0;
    let boidCount = 0;

    for (const boid of boids) {
      const dx = this.x - boid.pos.x;
      const dy = this.y - boid.pos.y;
      const distanceSq = dx * dx + dy * dy;

      //感知範囲外と自分はスキップ
      if (distanceSq > COH_PERCEPT_DIST_SQ || boid === this) {
        continue;
      }

      avgX += boid.pos.x;
      avgY += boid.pos.y;
      boidCount++;
    }

    //重心
    if (boidCount === 0) {
      return { x: 0, y: 0 };
    }
    avgX /= boidCount;
    avgY /= boidCount;

    avgVX = avgX - this.x;
    avgVY = avgY - this.y;

    //正規化
    const len = Math.hypot(avgVX, avgVY);
    avgVX = (avgVX / len) * MAX_VEL;
    avgVY = (avgVY / len) * MAX_VEL;

    let steerX = avgVX - this.vx;
    let steerY = avgVY - this.vy;

    //力の制限
    const steerLen = Math.hypot(steerX, steerY);
    if (steerLen > MAX_FORCE && steerLen > 0) {
      steerX = (steerX / steerLen) * MAX_FORCE;
      steerY = (steerY / steerLen) * MAX_FORCE;
    }


    return { x: steerX, y: steerY };
  }

  //合力の計算
  calcTotalForce(boids: Boid[]) {
    const sepF = this.separation(boids);
    const aliF = this.alignment(boids);
    const cohF = this.cohesion(boids);

    this.ax = sepF.x * SEP_WEIGHT + aliF.x * ALI_WEIGHT + cohF.x * COH_WEIGHT;
    this.ay = sepF.y * SEP_WEIGHT + aliF.y * ALI_WEIGHT + cohF.y * COH_WEIGHT;
  }

  //クリックで集合
  scatter(mouseX: number, mouseY: number) {
    const dx = this.x - mouseX;
    const dy = this.y - mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    //感知範囲のみ
    if (distance > 300) {
      return
    }

    const scatterFX = dx / distance * 5;
    const scatterFY = dy / distance * 5;

    this.vx += scatterFX;
    this.vy += scatterFY;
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

    //速度制限
    //あとで書き直す
    const speedSq = this.vx * this.vx + this.vy * this.vy;
    const maxSpeedSq = MAX_VEL * MAX_VEL;

    if (speedSq > maxSpeedSq) {
      const speed = Math.sqrt(speedSq);
      this.vx = (this.vx / speed) * MAX_VEL;
      this.vy = (this.vy / speed) * MAX_VEL;
    }

    //座標の更新
    this.x += this.vx;
    this.y += this.vy;

    this.wrapEdge();

    this.ax = 0;
    this.ay = 0;
  }

  render() {
    this.p.fill(200)
    this.p.ellipse(this.x, this.y, 10, 10);
  }
}
