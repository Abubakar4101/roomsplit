// Pure balance math — no DB, so it's trivially testable.
//
// Net balance per user across a set of expenses:
//   positive  => the group owes this user money (they've overpaid)
//   negative  => this user owes the group money
//
//   individual (loan): lender +amount, borrower -amount
//   combined (shared): payer +amount, each sharer -amount/N  (payer is a sharer too)

export type BalanceExpense = {
  type: "individual" | "combined";
  amount: number;
  paidBy: string;
  borrowerId?: string | null;
  splitWith?: string[];
};

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function computeBalances(
  expenses: BalanceExpense[],
  memberIds: string[]
): Record<string, number> {
  const balances: Record<string, number> = {};
  for (const id of memberIds) balances[id] = 0;

  for (const e of expenses) {
    if (e.type === "individual") {
      if (!e.borrowerId) continue;
      balances[e.paidBy] = (balances[e.paidBy] ?? 0) + e.amount;
      balances[e.borrowerId] = (balances[e.borrowerId] ?? 0) - e.amount;
    } else {
      const sharers = e.splitWith && e.splitWith.length > 0 ? e.splitWith : memberIds;
      const share = e.amount / sharers.length;
      balances[e.paidBy] = (balances[e.paidBy] ?? 0) + e.amount;
      for (const s of sharers) balances[s] = (balances[s] ?? 0) - share;
    }
  }

  for (const id of Object.keys(balances)) balances[id] = round2(balances[id]);
  return balances;
}

export type Settlement = { from: string; to: string; amount: number } | null;

// For a two-person group, collapse balances into a single "from owes to" line.
// Returns null when they're square.
export function settlementForPair(
  balances: Record<string, number>,
  memberIds: string[]
): Settlement {
  if (memberIds.length !== 2) {
    throw new Error("settlementForPair expects exactly 2 members");
  }
  const [a, b] = memberIds;
  const net = round2(balances[a] ?? 0); // a's net; b's is the mirror
  if (net === 0) return null;
  return net < 0
    ? { from: a, to: b, amount: Math.abs(net) } // a owes b
    : { from: b, to: a, amount: net }; // b owes a
}
