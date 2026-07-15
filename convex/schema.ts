import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  entries: defineTable({
    userId: v.id("users"),
    date: v.string(),
    type: v.optional(v.union(v.literal("sale"), v.literal("expense"))),
    description: v.optional(v.string()),
    amount: v.number(),
    quantity: v.number(),
    paymentMethod: v.optional(v.union(
      v.literal("cash"),
      v.literal("transfer"),
      v.literal("pos"),
      v.literal("credit")
    )),
    note: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_date", ["userId", "date"])
    .index("by_type", ["userId", "type"])
    .index("by_createdAt", ["createdAt"]),

  orders: defineTable({
    userId: v.id("users"),
    customerName: v.string(),
    item: v.string(),
    amount: v.number(),
    quantity: v.number(),
    note: v.optional(v.string()),
    paid: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_paid", ["userId", "paid"]),

  photos: defineTable({
    userId: v.id("users"),
    url: v.string(),
    label: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
