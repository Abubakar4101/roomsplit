import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { getOrCreateGroup } from "@/lib/auth";
import { createSession } from "@/lib/session";

export async function POST(req: Request) {
  const { name, email, password } = await req.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, email and password are required." }, { status: 400 });
  }
  if (String(password).length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }

  await connectDB();

  const existing = await User.findOne({ email: String(email).toLowerCase() });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });

  // Add the new user to the shared group.
  const group = await getOrCreateGroup();
  if (!group.memberIds.some((id: { toString(): string }) => id.toString() === user._id.toString())) {
    group.memberIds.push(user._id);
    await group.save();
  }

  await createSession(user._id.toString());
  return NextResponse.json({ ok: true });
}
