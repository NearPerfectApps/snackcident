import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,

  preferences: defineTable({
    userId: v.id("users"),
    cuisines: v.array(v.string()),
    dietaryRestrictions: v.array(v.string()),
    onboardingComplete: v.boolean(),
  }).index("by_userId", ["userId"]),

  restaurantCache: defineTable({
    placeId: v.string(),
    name: v.string(),
    location: v.object({
      lat: v.number(),
      lng: v.number(),
    }),
    address: v.string(),
    rating: v.optional(v.number()),
    priceLevel: v.optional(v.number()),
    cuisineType: v.string(),
    photoReference: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    fetchedAt: v.number(),
    queryKey: v.string(),
  })
    .index("by_queryKey", ["queryKey"])
    .index("by_fetchedAt", ["fetchedAt"]),
});
