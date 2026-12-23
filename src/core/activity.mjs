export const DAY=86400000;
export function activitySlot(ms){const day=Math.floor(ms/DAY);if(!Number.isSafeInteger(day)||day<0)throw new Error("Invalid day");return {["d"+day%90]:day};}
export function hasActivity(slots,day){if(!Number.isSafeInteger(day)||day<0)return false;const v=slots?.["d"+day%90];return typeof v?.toMillis==="function"&&Math.floor(v.toMillis()/DAY)===day;}
