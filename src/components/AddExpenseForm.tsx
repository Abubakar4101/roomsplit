"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Member } from "@/lib/groupData";

export default function AddExpenseForm({
  members,
  currentUserId,
}: {
  members: Member[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<"combined" | "individual">("combined");
  const [paidBy, setPaidBy] = useState(currentUserId);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const borrower = members.find((m) => m.id !== paidBy);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        amount: form.get("amount"),
        paidBy,
        borrowerId: type === "individual" ? borrower?.id : undefined,
        description: form.get("description"),
        category: form.get("category"),
        date: form.get("date"),
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    (e.target as HTMLFormElement).reset();
    setType("combined");
    setPaidBy(currentUserId);
    router.refresh();
  }

  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? "Unknown";
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form onSubmit={onSubmit} className="card flex flex-col gap-4 p-5">
      <h2 className="text-base font-bold">Add expense</h2>

      {/* type toggle */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setType("combined")}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            type === "combined" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"
          }`}
        >
          🤝 Combined
        </button>
        <button
          type="button"
          onClick={() => setType("individual")}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            type === "individual" ? "bg-white text-violet-700 shadow-sm" : "text-slate-500"
          }`}
        >
          💸 Loan
        </button>
      </div>

      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-semibold text-slate-400">
          ₨
        </span>
        <input
          name="amount"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          required
          className="input pl-8 text-lg font-semibold"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="label">Paid by</label>
        <select
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          className="input appearance-none"
        >
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
              {m.id === currentUserId ? " (you)" : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl bg-violet-50/70 px-3.5 py-2.5 text-sm text-slate-600">
        {type === "individual" && borrower ? (
          <>
            <span className="font-semibold text-violet-700">{nameOf(borrower.id)}</span> owes the
            full amount back.
          </>
        ) : (
          <>Split equally between everyone. 🍽️</>
        )}
      </div>

      <input
        name="description"
        type="text"
        placeholder="Description (e.g. Dinner, Groceries)"
        className="input"
      />
      <div className="grid grid-cols-2 gap-3">
        <input name="category" type="text" placeholder="Category" className="input" />
        <input name="date" type="date" defaultValue={today} className="input" />
      </div>

      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? "Adding…" : "Add expense"}
      </button>
    </form>
  );
}
