import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Expense } from "@/models/Expense";
import { getCurrentUser, getOrCreateGroup } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const body = await req.json();
  const { type, amount, paidBy, borrowerId, description, category, date } = body;

  const amt = Number(amount);
  if (!amt || amt <= 0) {
    return NextResponse.json({ error: "Amount must be greater than 0." }, { status: 400 });
  }
  if (type !== "individual" && type !== "combined") {
    return NextResponse.json({ error: "Invalid expense type." }, { status: 400 });
  }

  await connectDB();
  const group = await getOrCreateGroup();
  const memberIds = group.memberIds.map((id: { toString(): string }) => id.toString());

  const payer = paidBy && memberIds.includes(String(paidBy)) ? String(paidBy) : user._id.toString();

  const doc: Record<string, unknown> = {
    groupId: group._id,
    paidBy: payer,
    amount: amt,
    type,
    description: description ?? "",
    category: category ?? "",
    date: date ? new Date(date) : new Date(),
  };

  if (type === "individual") {
    // The borrower is the other member (the one who isn't the payer).
    const borrower = borrowerId ?? memberIds.find((id: string) => id !== payer);
    if (!borrower || !memberIds.includes(String(borrower))) {
      return NextResponse.json({ error: "A borrower is required for a loan." }, { status: 400 });
    }
    doc.borrowerId = borrower;
  } else {
    doc.splitWith = memberIds;
  }

  await Expense.create(doc);
  return NextResponse.json({ ok: true });
}
