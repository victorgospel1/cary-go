import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    customerName: v.string(),
    item: v.string(),
    amount: v.number(),
    quantity: v.number(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("orders", {
      ...args,
      paid: false,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("orders") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const togglePaid = mutation({
  args: { id: v.id("orders"), paid: v.boolean() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { paid: args.paid });
  },
});

export const bulkMarkPaid = mutation({
  args: { ids: v.array(v.id("orders")), paid: v.boolean() },
  handler: async (ctx, args) => {
    for (const id of args.ids) {
      await ctx.db.patch(id, { paid: args.paid });
    }
    return args.ids.length;
  },
});

export const listAll = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("orders")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const listByStatus = query({
  args: { userId: v.id("users"), paid: v.boolean() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("orders")
      .withIndex("by_paid", (q) =>
        q.eq("userId", args.userId).eq("paid", args.paid)
      )
      .collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});
