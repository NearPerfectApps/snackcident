import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getPreferences = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const prefs = await ctx.db
      .query("preferences")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    return prefs;
  },
});

export const saveCuisines = mutation({
  args: {
    cuisines: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("preferences")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { cuisines: args.cuisines });
    } else {
      await ctx.db.insert("preferences", {
        userId,
        cuisines: args.cuisines,
        dietaryRestrictions: [],
        onboardingComplete: false,
      });
    }
  },
});

export const saveDietary = mutation({
  args: {
    dietaryRestrictions: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("preferences")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        dietaryRestrictions: args.dietaryRestrictions,
        onboardingComplete: true,
      });
    } else {
      await ctx.db.insert("preferences", {
        userId,
        cuisines: [],
        dietaryRestrictions: args.dietaryRestrictions,
        onboardingComplete: true,
      });
    }
  },
});

export const updatePreferences = mutation({
  args: {
    cuisines: v.optional(v.array(v.string())),
    dietaryRestrictions: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("preferences")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .unique();

    if (!existing) throw new Error("Preferences not found");

    const updates: Record<string, unknown> = {};
    if (args.cuisines !== undefined) updates.cuisines = args.cuisines;
    if (args.dietaryRestrictions !== undefined)
      updates.dietaryRestrictions = args.dietaryRestrictions;

    await ctx.db.patch(existing._id, updates);
  },
});
