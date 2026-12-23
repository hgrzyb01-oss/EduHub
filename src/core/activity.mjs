export const DAY=86400000;
export function activitySlot(ms){const day=Math.floor(ms/DAY);if(!Number.isSafeInteger(day)||day<0)throw new Error("Invalid day");return {["d"+day%90]:day};}
export function hasActivity(slots,day){return Number.isSafeInteger(day)&&day>=0&&slots?.["d"+day%90]===day;}
