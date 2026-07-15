import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getGroupState } from "@/lib/groupData";
import { fmt, expenseEmoji } from "@/lib/format";
import AddExpenseForm from "@/components/AddExpenseForm";
import LogoutButton from "@/components/LogoutButton";
import Avatar from "@/components/Avatar";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const currentUserId = String(user._id);

  const { members, expenses, settlement } = await getGroupState();
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? "Unknown";

  let heroTitle: string;
  let heroSub: string;
  let heroGradient: string;
  if (!settlement) {
    heroTitle = fmt(0);
    heroSub = members.length < 2 ? "Waiting for your roommate to join" : "You're all square 🎉";
    heroGradient = "from-violet-600 to-indigo-600";
  } else if (settlement.from === currentUserId) {
    heroTitle = fmt(settlement.amount);
    heroSub = `You owe ${nameOf(settlement.to)}`;
    heroGradient = "from-rose-500 to-red-500";
  } else {
    heroTitle = fmt(settlement.amount);
    heroSub = `${nameOf(settlement.from)} owes you`;
    heroGradient = "from-emerald-500 to-teal-500";
  }

  return (
    <main className="mx-auto max-w-xl px-5 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-lg font-bold text-white shadow-md shadow-violet-500/30">
            ₨
          </span>
          <div>
            <h1 className="text-lg font-bold leading-tight">RoomSplit</h1>
            <p className="text-xs text-slate-500">Hi, {user.name as string}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/report"
            className="text-sm font-semibold text-violet-600 hover:underline"
          >
            Report
          </Link>
          <LogoutButton />
        </div>
      </header>

      {/* hero balance */}
      <div
        className={`mb-6 overflow-hidden rounded-3xl bg-gradient-to-br ${heroGradient} p-6 text-white shadow-xl shadow-violet-500/20`}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
          Current balance
        </p>
        <p className="mt-1 text-4xl font-extrabold tracking-tight">{heroTitle}</p>
        <p className="mt-1 text-sm font-medium text-white/90">{heroSub}</p>
        {members.length >= 2 && (
          <div className="mt-4 flex -space-x-2">
            {members.map((m) => (
              <span key={m.id} className="ring-2 ring-white/40 rounded-full">
                <Avatar id={m.id} name={m.name} size="sm" />
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mb-6">
        <AddExpenseForm members={members} currentUserId={currentUserId} />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">
          Unsettled expenses
        </h2>
        {expenses.length === 0 ? (
          <div className="card p-8 text-center text-sm text-slate-500">
            No expenses yet. Add your first one above. 👆
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {expenses.map((e) => (
              <li key={e.id} className="card flex items-center gap-3 p-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl">
                  {expenseEmoji(e.type, `${e.description} ${e.category}`)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{e.description || "(no description)"}</p>
                  <p className="truncate text-xs text-slate-500">
                    {e.type === "combined"
                      ? `Shared · paid by ${nameOf(e.paidBy)}`
                      : `Loan · ${nameOf(e.paidBy)} → ${nameOf(e.borrowerId ?? "")}`}
                    {e.category ? ` · ${e.category}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{fmt(e.amount)}</p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(e.date).toLocaleDateString("en-PK", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
