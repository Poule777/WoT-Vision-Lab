'use strict';
const assert = require('node:assert/strict');
const { initial, evaluate, range, foliage, rows, preset, fromRecord, effective, distanceToHide } = require('../app/model.js');
const s=initial(), eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
let a=s.tanks[0], b=s.tanks[1];
eq(evaluate(s).seen[0].limit,382.92);
eq(evaluate(s).seen[0].cover,10);
eq(evaluate(s).seen[1].cover,0);
eq(distanceToHide(s,0),383);
s.bushes=preset('far');eq(evaluate(s).seen[0].limit,220.52);eq(evaluate(s).seen[1].cover,50);
s.bushes=preset('double');eq(evaluate(s).seen[0].limit,98.72);
s.bushes=preset('open');eq(evaluate(s).seen[0].limit,423.52);
// Live comparison on 25 December 2026, both sites. Rows 80/50/25/0, columns still, shot, moving, moving shot.
const reference=[
 [[50,99,50,107],[91,221,131,229],[192,322,233,330],[294,424,334,432]],
 [[50,147,70,158],[121,251,174,262],[207,337,260,348],[294,424,346,434]],
 [[50,164,90,175],[131,261,187,272],[212,342,268,353],[294,424,349,435]]
];
for(let c=0;c<3;c++){
 b.cvs=c;
 assert.deepEqual(rows(a,b).map(row=>row.map(Math.round)), reference[c]);
}
b.cvs=0;
s.bushes=preset('near');a.shot=false;eq(evaluate(s).seen[0].limit,90.6);
a.shot=true;s.bushes.push({side:0,offset:8,density:30});
eq(foliage(s,0),10);s.retention=30;eq(foliage(s,0),15);
s.bushes[1].offset=15;eq(foliage(s,0),45);
s.bushes[0].offset=15;eq(foliage(s,0),80);eq(foliage(s,1),80);
s.blocked=true;s.distance=51;assert.ok(evaluate(s).seen.every(t=>!t.visible));s.distance=50;assert.ok(evaluate(s).seen.every(t=>t.visible));
eq(range(600,0,0,0,false).limit,445);
eq(range(450,45,80,0,false).limit,50);
eq(range(456,40,50,2,true).limit,151.5);
eq(range(456,0,80,2,false).cover,64);

const db=require("../app/catalog.js");assert.equal(db.length,0,"public preview must not include third-party profiles");
console.log("PASS — manual-input visibility model and no bundled catalog");


// Boundary regression checks: spotting caps, foliage caps and CVS effects.
for (const view of [50, 445, 600]) {
  eq(range(view, 100, 80, 0, false).limit, 50);
  eq(range(view, 0, 0, 0, false).limit, Math.min(view, 445));
}
for (const bush of [80, 100, 500]) {
  eq(range(456, 0, bush, 0, false).cover, 80);
}
for (const cvs of [0, 1, 2]) {
  const still = range(456, 40, 50, cvs, false);
  const moving = range(456, 40, 50, cvs, true);
  assert.ok(still.limit >= 50 && still.limit <= 445);
  assert.ok(moving.limit >= 50 && moving.limit <= 445);
  assert.ok(moving.limit >= still.limit, `CVS tier ${cvs}: moving should not improve camouflage`);
}
for (const d of [0, 50, 51, 445, 565]) {
  const state = initial();
  state.distance = d;
  state.blocked = true;
  assert.equal(evaluate(state).seen[0].visible, d <= 50);
  assert.equal(evaluate(state).seen[1].visible, d <= 50);
}
assert.equal(require('../app/model.js').killRange(0), 0);
assert.equal(require('../app/model.js').killRange(1200), 195);
console.log('PASS — boundary regression checks');

// Planner invariants: blocked line of sight and highest possible spotting range.
const {shotPlan}=require('../app/model.js');
const blocked=initial();blocked.blocked=true;
assert.deepEqual(shotPlan(blocked),{safe:[],solo:[],nearest:null,recommended:null});
const maxSpot=initial();maxSpot.bushes=[];
maxSpot.tanks[1].view=700;
maxSpot.tanks[0].stationary=0;maxSpot.tanks[0].moving=0;
maxSpot.tanks[0].stillShot=0;maxSpot.tanks[0].moveShot=0;
assert.ok(shotPlan(maxSpot).recommended>=446,'a safe position exists beyond the 445m spotting cap');
console.log('PASS — shot planner blocked and maximum-view boundary');
