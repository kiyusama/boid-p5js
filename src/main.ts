import p5 from "p5";
import { setup } from "./setup";
import { draw } from "./draw";

new p5((p: p5) => {
  p.setup = () => setup(p);
  p.draw = () => draw(p);
});
