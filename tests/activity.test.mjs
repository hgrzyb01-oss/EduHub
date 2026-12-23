import assert from "node:assert/strict";
import {activitySlot,hasActivity,DAY} from "../src/core/activity.mjs";
const a=21000,b=a+1;let slots={...activitySlot(a*DAY),...activitySlot(b*DAY)};
assert.equal(hasActivity(slots,a),true);assert.equal(hasActivity(slots,b),true);
slots={...slots,...activitySlot(a*DAY)};assert.equal(Object.keys(slots).length,2);
for(let d=a;d<a+180;d++)slots={...slots,...activitySlot(d*DAY)};
assert.equal(Object.keys(slots).length,90);assert.equal(hasActivity(slots,a),false);assert.equal(hasActivity(slots,a+179),true);
assert.equal(hasActivity({d0:true},0),false);assert.throws(()=>activitySlot(NaN));
console.log("Activity slot unit tests passed");
