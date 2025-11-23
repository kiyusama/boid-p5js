import p5 from "p5";
import { ALI_PERCEPT_DIST, ALI_WEIGHT, COH_PERCEPT_DIST, COH_WEIGHT, MAX_FORCE, MAX_VEL, SEP_PERCEPT_DIST, SEP_WEIGHT } from "./constants";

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
    this.acc.set(0, 0);

    let sepF = this.separation(boids);
    let aliF = this.alignment(boids);
    let cohF = this.cohesion(boids);

    //重み付け
    sepF.mult(SEP_WEIGHT);
    aliF.mult(ALI_WEIGHT);
    cohF.mult(COH_WEIGHT);

    this.acc.add(sepF);
    this.acc.add(aliF);
    this.acc.add(cohF);
  }

  //クリックで発散
  scatter(mouseX: number, mouseY: number) {
    const mousePos = this.p.createVector(mouseX, mouseY);
    const scatterVel = p5.Vector.sub(this.pos, mousePos);
    const distance = p5.Vector.dist(this.pos, mousePos);

    //感知範囲のみ
    if (distance > 300) {
      return
    }

    scatterVel.normalize();
    scatterVel.mult(5);
    this.vel.add(scatterVel);
  }

  //画面端で反対側へ
  wrapEdge() {
    if (this.pos.x > this.p.width) this.pos.x = 0;
    if (this.pos.x < 0) this.pos.x = this.p.width;
    if (this.pos.y > this.p.height) this.pos.y = 0;
    if (this.pos.y < 0) this.pos.y = this.p.height;
  }

  update() {
    //速度の更新
    this.vel.add(this.acc);
    //速度制限
    this.vel.limit(MAX_VEL);
    //座標の更新
    this.pos.add(this.vel);

    this.wrapEdge();
  }

  render() {
    const angle = this.vel.heading() + this.p.HALF_PI;

    this.p.push();
    this.p.translate(this.pos.x, this.pos.y);
    this.p.rotate(angle);

    this.p.fill(200);
    this.p.noStroke();
    this.p.triangle(0, -8, -4, 6, 4, 6);

    this.p.pop();
  }
}
