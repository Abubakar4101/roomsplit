import "server-only";
import { connectDB } from "./db";
import { getSession } from "./session";
import { User } from "@/models/User";
import { Group } from "@/models/Group";

// The current logged-in user document, or null.
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  await connectDB();
  return User.findById(session.userId).lean();
}

// This app is single-group by design (you + your roommate share one space).
// Return that shared group, creating it on first use.
export async function getOrCreateGroup() {
  await connectDB();
  let group = await Group.findOne();
  if (!group) group = await Group.create({ name: "Home", memberIds: [] });
  return group;
}
