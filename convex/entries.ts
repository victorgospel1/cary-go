import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    date: v.string(),
    type: v.union(v.literal("sale"), v.literal("expense")),
    description: v.string(),
    amount: v.number(),
    quantity: v.number(),
    paymentMethod: v.union(
      v.literal("cash"),
      v.literal("transfer"),
      v.literal("pos"),
      v.literal("credit")
    ),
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
  args: { id: v.id("entries"), userId: v.id("users") },
  handler: async (ctx, args) => {
    const entry = await ctx.db.get(args.id);
    if (!entry) throw new Error("Entry not found.");
    if (entry.userId !== args.userId) throw new Error("Unauthorized.");
    await ctx.db.delete(args.id);
  },
});

export const update = mutation({
  args: {
    id: v.id("entries"),
    userId: v.id("users"),
    date: v.string(),
    type: v.union(v.literal("sale"), v.literal("expense")),
    description: v.string(),
    amount: v.number(),
    quantity: v.number(),
    paymentMethod: v.union(
      v.literal("cash"),
      v.literal("transfer"),
      v.literal("pos"),
      v.literal("credit")
    ),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const entry = await ctx.db.get(args.id);
    if (!entry) throw new Error("Entry not found.");
    if (entry.userId !== args.userId) throw new Error("Unauthorized.");
    const { id, userId, ...rest } = args;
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
      {
        date: string;
        sales: number;
        expenses: number;
        cashSales: number;
        transferSales: number;
        posSales: number;
        creditSales: number;
        cashExpenses: number;
        transferExpenses: number;
        totalQuantity: number;
        salesCount: number;
        expenseCount: number;
      }
    >();

    for (const row of rows) {
      const existing = byDate.get(row.date) ?? {
        date: row.date,
        sales: 0,
        expenses: 0,
        cashSales: 0,
        transferSales: 0,
        posSales: 0,
        creditSales: 0,
        cashExpenses: 0,
        transferExpenses: 0,
        totalQuantity: 0,
        salesCount: 0,
        expenseCount: 0,
      };

      if (row.type === "sale") {
        existing.sales += row.amount;
        existing.salesCount += 1;
        existing.totalQuantity += row.quantity;
        if (row.paymentMethod === "cash") existing.cashSales += row.amount;
        else if (row.paymentMethod === "transfer")
          existing.transferSales += row.amount;
        else if (row.paymentMethod === "pos") existing.posSales += row.amount;
        else if (row.paymentMethod === "credit")
          existing.creditSales += row.amount;
      } else {
        existing.expenses += row.amount;
        existing.expenseCount += 1;
        if (row.paymentMethod === "cash") existing.cashExpenses += row.amount;
        else if (row.paymentMethod === "transfer")
          existing.transferExpenses += row.amount;
      }

      byDate.set(row.date, existing);
    }

    return Array.from(byDate.values()).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  },
});

export const todaySummary = query({
  args: { userId: v.id("users"), date: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("entries")
      .withIndex("by_date", (q) =>
        q.eq("userId", args.userId).eq("date", args.date)
      )
      .collect();

    let totalSales = 0;
    let totalExpenses = 0;
    let cashSales = 0;
    let transferSales = 0;
    let posSales = 0;
    let creditSales = 0;
    let cashExpenses = 0;
    let transferExpenses = 0;
    let totalQuantity = 0;

    for (const row of rows) {
      if (row.type === "sale") {
        totalSales += row.amount;
        totalQuantity += row.quantity;
        if (row.paymentMethod === "cash") cashSales += row.amount;
        else if (row.paymentMethod === "transfer") transferSales += row.amount;
        else if (row.paymentMethod === "pos") posSales += row.amount;
        else if (row.paymentMethod === "credit") creditSales += row.amount;
      } else {
        totalExpenses += row.amount;
        if (row.paymentMethod === "cash") cashExpenses += row.amount;
        else if (row.paymentMethod === "transfer")
          transferExpenses += row.amount;
      }
    }

    return {
      totalSales,
      totalExpenses,
      net: totalSales - totalExpenses,
      cashSales,
      transferSales,
      posSales,
      creditSales,
      cashExpenses,
      transferExpenses,
      totalQuantity,
      salesCount: rows.filter((r) => r.type === "sale").length,
      expenseCount: rows.filter((r) => r.type === "expense").length,
    };
  },
});
