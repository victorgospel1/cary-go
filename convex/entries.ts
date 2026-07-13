import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    date: v.string(),
    name: v.string(),
    amount: v.number(),
    quantity: v.number(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("entries", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("entries") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const update = mutation({
  args: {
    id: v.id("entries"),
    date: v.string(),
    name: v.string(),
    amount: v.number(),
    quantity: v.number(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    await ctx.db.patch(id, rest);
  },
});

export const listByDate = query({
  args: { userId: v.id("users"), date: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("entries")
      .withIndex("by_date", (q) =>
        q.eq("userId", args.userId).eq("date", args.date)
      )
      .collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const listAll = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("entries")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const dailySummaries = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("entries")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const byDate = new Map<
      string,
      { date: string; totalAmount: number; totalQuantity: number; count: number }
    >();

    for (const row of rows) {
      const existing = byDate.get(row.date);
      if (existing) {
        existing.totalAmount += row.amount;
        existing.totalQuantity += row.quantity;
        existing.count += 1;
      } else {
        byDate.set(row.date, {
          date: row.date,
          totalAmount: row.amount,
          totalQuantity: row.quantity,
          count: 1,
        });
      }
    }

    return Array.from(byDate.values()).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  },
});
