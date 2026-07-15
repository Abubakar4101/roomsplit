"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SettleButton({ label }: { label: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function settle() {
    if (!confirm(`Mark this as settled?\n\n${label}`)) return;
    setError("");
    setLoading(true);
    const res = await fetch("/api/settle", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button
        onClick={settle}
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:from-emerald-400 hover:to-teal-400 active:scale-[.99] disabled:opacity-50"
      >
        {loading ? "Settling…" : "✓ Settle up"}
      </button>
      {error && (
        <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
      )}
    </div>
  );
}
