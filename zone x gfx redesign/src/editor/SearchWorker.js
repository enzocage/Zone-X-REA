import { proposeZones } from "./Generator.js";
import { solveZone } from "./Puzzle.js";

self.onmessage = ({ data }) => {
  try {
    const result = data.cfg
      ? proposeZones(data.cfg, (progress) => postMessage({ progress }))
      : solveZone(data.zone);
    postMessage({ result });
  } catch (e) {
    postMessage({ error: e.message });
  }
};
