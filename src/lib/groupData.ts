import "server-only";
import { connectDB } from "./db";
import { getOrCreateGroup } from "./auth";
import { User } from "@/models/User";
import { Expense } from "@/models/Expense";
import { computeBalances, settlementForPair, type BalanceExpense } from "./balance";

export type Member = { id: string; name: string };

export type ExpenseView = {
  id: string;
  type: "individual" | "combined";
  amount: number;
  paidBy: string;
  borrowerId: string | null;
  description: string;
  category: string;
  date: string;
};

export type GroupState = {
  groupId: string;
  members: Member[];
  memberIds: string[];
  expenses: ExpenseView[];
  balances: Record<string, number>;
  settlement: { from: string; to: string; amount: number } | null;
};

// Load everything the dashboard/report needs, as plain serializable objects.
export async function getGroupState(): Promise<GroupState> {
  await connectDB();
  const group = await getOrCreateGroup();

  const members = await User.find({ _id: { $in: group.memberIds } }).lean();
  const memberViews: Member[] = members.map((m) => ({
    id: String(m._id),
    name: m.name as string,
  }));
  const memberIds = memberViews.map((m) => m.id);

  const expenses = await Expense.find({ groupId: group._id, settlementId: null })
    .sort({ date: -1 })
    .lean();

  const expenseViews: ExpenseView[] = expenses.map((e) => ({
    id: String(e._id),
    type: e.type,
    amount: e.amount,
    paidBy: String(e.paidBy),
    borrowerId: e.borrowerId ? String(e.borrowerId) : null,
    description: e.description ?? "",
    category: e.category ?? "",
    date: new Date(e.date).toISOString(),
  }));

  const forBalance: BalanceExpense[] = expenseViews.map((e) => ({
    type: e.type,
    amount: e.amount,
    paidBy: e.paidBy,
    borrowerId: e.borrowerId,
    splitWith: e.type === "combined" ? memberIds : undefined,
  }));

  const balances = computeBalances(forBalance, memberIds);
  const settlement = memberIds.length === 2 ? settlementForPair(balances, memberIds) : null;

  return {
    groupId: String(group._id),
    members: memberViews,
    memberIds,
    expenses: expenseViews,
    balances,
    settlement,
  };
}
