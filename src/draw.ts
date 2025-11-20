import p5 from "p5";

export function draw(sketch: p5) {
  sketch.background(200);
  sketch.ellipse(sketch.width / 2, sketch.height / 2, 120, 120);
}
