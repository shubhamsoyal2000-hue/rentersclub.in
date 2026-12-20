import assert from "node:assert/strict";
import { coverArm, coverExperimentLength, winningCover } from "../src/lib/cover-metrics.ts";

assert.equal(coverExperimentLength, 28*24*60*60*1000);
assert.equal(coverArm("c".repeat(32)),0);
assert.equal(coverArm("b".repeat(32)),1);
assert.equal(winningCover({views:4,clicks:0},{views:5,clicks:5}),0,"avoid switching on sparse traffic");
assert.equal(winningCover({views:300,clicks:6},{views:300,clicks:12}),0,"minimum clicks");
assert.equal(winningCover({views:300,clicks:30},{views:300,clicks:32}),0,"avoid switching on noise");
assert.equal(winningCover({views:300,clicks:20},{views:300,clicks:48}),1,"switch when challenger wins");
assert.equal(winningCover({views:300,clicks:48},{views:300,clicks:20}),0,"keep the original when better");
console.log("Cover assignment and winner/insufficient-data cases passed.");
