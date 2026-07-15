import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Expense } from "@/models/Expense";
import { Settlement } from "@/models/Settlement";
import { getCurrentUser } from "@/lib/auth";
import { getGroupState } from "@/lib/groupData";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  await connectDB();
  const { groupId, settlement } = await getGroupState();

  if (!settlement) {
    return NextResponse.json({ error: "Nothing to settle — you're all square." }, { status: 400 });
  }

  const record = await Settlement.create({
    groupId,
    fromUser: settlement.from,
    toUser: settlement.to,
    amount: settlement.amount,
    settledAt: new Date(),
  });

  // Fold every currently-unsettled expense into this settlement so the next
  // period starts from zero.
  await Expense.updateMany(
    { groupId, settlementId: null },
    { $set: { settlementId: record._id } }
  );

  return NextResponse.json({ ok: true });
}
