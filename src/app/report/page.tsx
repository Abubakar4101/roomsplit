import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getGroupState } from "@/lib/groupData";
import { connectDB } from "@/lib/db";
import { Settlement } from "@/models/Settlement";
import { fmt } from "@/lib/format";
import SettleButton from "@/components/SettleButton";
import Avatar from "@/components/Avatar";

export default async function ReportPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const currentUserId = String(user._id);

  const { groupId, members, expenses, balances, settlement } = await getGroupState();
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? "Unknown";

  const combinedTotal = expenses
    .filter((e) => e.type === "combined")
    .reduce((s, e) => s + e.amount, 0);
  const share = members.length > 0 ? combinedTotal / members.length : 0;

  const rows = members.map((m) => {
    const paidCombined = expenses
      .filter((e) => e.type === "combined" && e.paidBy === m.id)
      .reduce((s, e) => s + e.amount, 0);
    const lent = expenses
      .filter((e) => e.type === "individual" && e.paidBy === m.id)
      .reduce((s, e) => s + e.amount, 0);
    const borrowed = expenses
      .filter((e) => e.type === "individual" && e.borrowerId === m.id)
      .reduce((s, e) => s + e.amount, 0);
    return { m, paidCombined, lent, borrowed, net: balances[m.id] ?? 0 };
  });

  let summary: string;
  let summaryGradient: string;
  if (!settlement) {
    summary = members.length < 2 ? "Waiting for your roommate to join." : "You're all square 🎉";
    summaryGradient = "from-violet-600 to-indigo-600";
  } else if (settlement.from === currentUserId) {
    summary = `You owe ${nameOf(settlement.to)} ${fmt(settlement.amount)}`;
    summaryGradient = "from-rose-500 to-red-500";
  } else {
    summary = `${nameOf(settlement.from)} owes you ${fmt(settlement.amount)}`;
    summaryGradient = "from-emerald-500 to-teal-500";
  }

  await connectDB();
  const history = await Settlement.find({ groupId }).sort({ settledAt: -1 }).lean();

  return (
    <main className="mx-auto max-w-xl px-5 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-bold">Monthly report</h1>
        <Link href="/" className="text-sm font-semibold text-violet-600 hover:underline">
          ← Dashboard
        </Link>
      </header>

      <div
        className={`mb-6 rounded-3xl bg-gradient-to-br ${summaryGradient} p-6 text-center text-lg font-bold text-white shadow-xl shadow-violet-500/20`}
      >
        {summary}
      </div>

      <section className="mb-6">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
          Breakdown (this period)
        </h2>
        <div className="card overflow-x-auto p-1">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-3 py-2.5">Person</th>
                <th className="px-3 py-2.5 text-right">Shared</th>
                <th className="px-3 py-2.5 text-right">Lent</th>
                <th className="px-3 py-2.5 text-right">Borrowed</th>
                <th className="px-3 py-2.5 text-right">Net</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.m.id} className="border-t border-slate-100">
                  <td className="px-3 py-2.5">
                    <span className="flex items-center gap-2">
                      <Avatar id={r.m.id} name={r.m.name} size="sm" />
                      <span className="font-semibold">
                        {r.m.name}
                        {r.m.id === currentUserId ? " (you)" : ""}
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{fmt(r.paidCombined)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{fmt(r.lent)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{fmt(r.borrowed)}</td>
                  <td
                    className={`px-3 py-2.5 text-right font-bold tabular-nums ${
                      r.net < 0 ? "text-rose-600" : r.net > 0 ? "text-emerald-600" : "text-slate-500"
                    }`}
                  >
                    {fmt(r.net)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 px-1 text-xs text-slate-500">
          Shared total {fmt(combinedTotal)} · each person&apos;s share {fmt(share)}. Net positive =
          owed to them, negative = they owe.
        </p>
      </section>

      {settlement && (
        <section className="mb-8">
          <SettleButton label={summary} />
          <p className="mt-2 text-center text-xs text-slate-500">
            Settling records this balance and clears all current expenses so the next period starts
            fresh.
          </p>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">History</h2>
        {history.length === 0 ? (
          <div className="card p-6 text-center text-sm text-slate-500">No settlements yet.</div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {history.map((h) => (
              <li key={String(h._id)} className="card flex items-center gap-3 p-3.5 text-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg">
                  ✓
                </span>
                <div className="flex-1">
                  <p className="font-semibold">
                    {nameOf(String(h.fromUser))} → {nameOf(String(h.toUser))}
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(h.settledAt).toLocaleDateString("en-PK", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="font-bold">{fmt(h.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
