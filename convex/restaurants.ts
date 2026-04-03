import { internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const getCached = internalQuery({
  args: { queryKey: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("restaurantCache")
      .withIndex("by_queryKey", (q) => q.eq("queryKey", args.queryKey))
      .collect();
  },
});

export const cacheResults = internalMutation({
  args: {
    queryKey: v.string(),
    restaurants: v.array(
      v.object({
        placeId: v.string(),
        name: v.string(),
        location: v.object({ lat: v.number(), lng: v.number() }),
        address: v.string(),
        rating: v.optional(v.number()),
        priceLevel: v.optional(v.number()),
        cuisineType: v.string(),
        photoReference: v.optional(v.string()),
        photoUrl: v.optional(v.string()),
        fetchedAt: v.number(),
        queryKey: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    // Delete old cache entries for this query
    const existing = await ctx.db
      .query("restaurantCache")
      .withIndex("by_queryKey", (q) => q.eq("queryKey", args.queryKey))
      .collect();

    for (const doc of existing) {
      await ctx.db.delete(doc._id);
    }

    // Insert new results
    for (const restaurant of args.restaurants) {
      await ctx.db.insert("restaurantCache", restaurant);
    }
  },
});

export const clearStaleCache = internalMutation({
  args: {},
  handler: async (ctx) => {
    const cutoff = Date.now() - CACHE_TTL_MS;
    const stale = await ctx.db
      .query("restaurantCache")
      .withIndex("by_fetchedAt", (q) => q.lt("fetchedAt", cutoff))
      .collect();

    for (const doc of stale) {
      await ctx.db.delete(doc._id);
    }

    return { deleted: stale.length };
  },
});
