import assert from "node:assert/strict";
import { test } from "node:test";
import { activitySlot, hasActivity, hasRecentActivity, DAY, RETENTION_DAYS } from "../src/core/activity.mjs";

const timestamp = day => ({ toMillis: () => day * DAY });
const key = day => Object.keys(activitySlot(day * DAY))[0];

test("UTC boundaries and rotating slot", () => {
  assert.deepEqual(activitySlot(21000 * DAY), activitySlot(21001 * DAY - 1));
  assert.notDeepEqual(activitySlot(21000 * DAY), activitySlot(21001 * DAY));
  assert.equal(key(21000), key(21000 + RETENTION_DAYS));
});

test("90-day rotation overwrites expired slots without losing other days", () => {
  const slots = {};
  for (let day = 21000; day < 21180; day++) slots[key(day)] = timestamp(day);
  assert.equal(Object.keys(slots).length, RETENTION_DAYS);
  assert.equal(hasActivity(slots, 21179), true);
  assert.equal(hasActivity(slots, 21090), true);
  assert.equal(hasActivity(slots, 21089), false);
  assert.equal(hasActivity(slots, 21000), false);
});

test("old and future timestamps do not count in a current reporting window", () => {
  const today = 22000;
  const slots = { [key(today - 90)]: timestamp(today - 90), [key(today + 1)]: timestamp(today + 1) };
  assert.equal(hasRecentActivity(slots, today, 90), false);
  slots[key(today - 6)] = timestamp(today - 6);
  assert.equal(hasRecentActivity(slots, today, 7), true);
  assert.equal(hasRecentActivity(slots, today, 1), false);
  assert.equal(hasRecentActivity(slots, today, 6), false);
  assert.equal(hasRecentActivity(slots, today, 91), false);
});

test("invalid inputs and malformed historical values are ignored", () => {
  for (const bad of [NaN, Infinity, -1, null, "123", undefined]) assert.throws(() => activitySlot(bad));
  assert.equal(hasActivity(null, 22000), false);
  assert.equal(hasActivity({ [key(22000)]: 22000 * DAY }, 22000), false);
  assert.equal(hasActivity({}, NaN), false);
});
