const fs = require("fs");
const vm = require("vm");
const context = { console, crypto: require("crypto").webcrypto, globalThis: {} };
context.globalThis = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync(__dirname + "/www/engine.js", "utf8"), context);
const E = context.KokleEngine;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const pounds = E.tensionPounds(0.00001418, 25.5, 392);
assert(Math.abs(pounds - 14.7) < 0.05, "plain .008 checkpoint");
assert(E.parsePitch("A4").frequency === 440, "A4");
assert(E.nearestAny(1.15).itemCode === "NW046", "1.15 mm snaps to NW046");
assert(E.nearest(0.20, false).itemCode === "PL008", "0.20 mm snaps to PL008");
assert(E.breakKilograms(E.matchCode("PL008")) > 0, "plain break");
assert(E.breakKilograms(E.matchCode("NW046")) == null, "wound break unpublished");

const config = E.makeConfig({
  name: "E kokle",
  details: "",
  stringCount: 19,
  lowestNote: "A2",
  key: "e",
  longestCm: 80,
  shortestCm: 20,
  gaugeUnit: "millimetres",
  firstGaugeMm: 1.15,
  lastGaugeMm: 0.20,
}, []);
assert(config.strings[0].gaugeText === "NW046", "bass code");
assert(config.strings[18].gaugeText === "PL008", "treble code");
assert(config.strings[1].wound, "B2 uses wound when plain cannot reach the target");
const printed = E.printout(config);
assert(printed.includes("Break"), "printout");
assert(printed.includes("in "), "printout keeps a space after the size column");
console.log("mobile checks passed");
