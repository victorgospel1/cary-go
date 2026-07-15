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
  args: { id: v.id("orders"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.id);
    if (!order) throw new Error("Order not found.");
    if (order.userId !== args.userId) throw new Error("Unauthorized.");
    await ctx.db.delete(args.id);
  },
});

export const togglePaid = mutation({
  args: { id: v.id("orders"), paid: v.boolean(), userId: v.id("users") },
  handler: async (ctx, args) => {
    const order = await ctx.db.get(args.id);
    if (!order) throw new Error("Order not found.");
    if (order.userId !== args.userId) throw new Error("Unauthorized.");
    await ctx.db.patch(args.id, { paid: args.paid });
  },
});

export const bulkMarkPaid = mutation({
  args: { ids: v.array(v.id("orders")), paid: v.boolean(), userId: v.id("users") },
  handler: async (ctx, args) => {
    const errors: string[] = [];
    let updated = 0;
    for (const id of args.ids) {
      try {
        const order = await ctx.db.get(id);
        if (!order) {
          errors.push(`Order ${id} not found.`);
          continue;
        }
        if (order.userId !== args.userId) {
          errors.push(`Order ${id} unauthorized.`);
          continue;
        }
        await ctx.db.patch(id, { paid: args.paid });
        updated++;
      } catch (err) {
        errors.push(`Failed to update order ${id}: ${err}`);
      }
    }
    return { updated, errors };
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
