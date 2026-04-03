import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

crons.hourly(
  "clear stale restaurant cache",
  { minuteUTC: 0 },
  internal.restaurants.clearStaleCache
);

export default crons;
