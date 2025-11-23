import p5 from "p5";
import { ALI_PERCEPT_DIST, ALI_PERCEPT_DIST_SQ, ALI_WEIGHT, COH_PERCEPT_DIST, COH_PERCEPT_DIST_SQ, COH_WEIGHT, MAX_FORCE, MAX_VEL, SEP_PERCEPT_DIST, SEP_PERCEPT_DIST_SQ, SEP_WEIGHT } from "./constants";

export class Boid {

  private p: p5;
  private pos: p5.Vector;
  private vel: p5.Vector;
  private acc: p5.Vector;

  constructor(p: p5) {
    this.p = p;
    this.pos = p.createVector(p.random(p.width), p.random(p.height));
    this.vel = p.createVector(p.random(-MAX_VEL, MAX_VEL), p.random(-MAX_VEL, MAX_VEL));
    this.acc = p.createVector(0, 0);
  }

  //分離作用
  separation(boids: Boid[]) {
    let steerVec = this.p.createVector(0, 0);
    let boidCount = 0;

    for (const boid of boids) {
      const distance = p5.Vector.dist(this.pos, boid.pos);

      //感知範囲外または自身はスキップ
      if (distance > SEP_PERCEPT_DIST || boid === this) {
        continue;
      }

      let diff = p5.Vector.sub(this.pos, boid.pos);
      diff.div(distance ** 2);
      steerVec.add(diff);

      boidCount++;
    }

    if (boidCount !== 0) {
      //平均を取る
      steerVec.div(boidCount);
      //正規化
      steerVec.setMag(MAX_VEL);
      //力の計算
      steerVec.sub(this.vel);
      //力の制限
      steerVec.limit(MAX_FORCE);
    }
    return steerVec;
  }

  //整列作用
  alignment(boids: Boid[]) {
    let steerVec = this.p.createVector(0, 0);
    let boidCount = 0;

    for (const boid of boids) {
      const distance = p5.Vector.dist(this.pos, boid.pos);

      //感知範囲外または自身はスキップ
      if (distance > ALI_PERCEPT_DIST || boid === this) {
        continue;
      }
      steerVec.add(boid.vel);

      boidCount++;
    }

    if (boidCount !== 0) {
      //平均を取る
      steerVec.div(boidCount);
      //正規化
      steerVec.setMag(MAX_VEL);
      //力の計算
      steerVec.sub(this.vel);
      //力の制限
      steerVec.limit(MAX_FORCE);
    }
    return steerVec;
  }

  //結合作用
  cohesion(boids: Boid[]) {
    let steerVec = this.p.createVector(0, 0);
    let boidCount = 0;

    for (const boid of boids) {
      const distance = p5.Vector.dist(this.pos, boid.pos);

      //感知範囲外または自身はスキップ
      if (distance > COH_PERCEPT_DIST || boid === this) {
        continue;
      }

      steerVec.add(boid.pos);
      boidCount++;
    }


    if (boidCount !== 0) {
      //重心
      steerVec.div(boidCount);
      //重心へのベクトル
      steerVec.sub(this.pos);
      //正規化
      steerVec.setMag(MAX_VEL);
      //力の計算
      steerVec.sub(this.vel);
      //力の制限
      steerVec.limit(MAX_FORCE);
    }
    return steerVec;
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
