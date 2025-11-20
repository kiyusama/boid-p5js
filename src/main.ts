import p5 from "p5";

new p5((sketch: p5) => {
  sketch.setup = () => {
    sketch.createCanvas(sketch.windowWidth, sketch.windowHeight);
  };

  sketch.draw = () => {
    sketch.background(220);
    sketch.ellipse(sketch.width / 2, sketch.height / 2, 100, 100);
  };
});
