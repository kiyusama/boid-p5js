import p5 from "p5";
import { setup } from "./setup";
import { draw } from "./draw";

new p5((sketch: p5) => {
  sketch.setup = () => setup(sketch);
  sketch.draw = () => draw(sketch);
});
