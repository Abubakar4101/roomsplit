// Display helper for Pakistani Rupee amounts.
export function fmt(n: number): string {
  return `₨${n.toLocaleString("en-PK", { maximumFractionDigits: 2 })}`;
}

// Pick a fun emoji for an expense from its text (loans always show 💸).
export function expenseEmoji(type: "individual" | "combined", text: string): string {
  if (type === "individual") return "💸";
  const t = text.toLowerCase();
  if (/food|dinner|lunch|breakfast|khana|meal|restaurant|eat/.test(t)) return "🍽️";
  if (/grocer|vegetable|sabzi|kirana|market/.test(t)) return "🛒";
  if (/rent|kiraya/.test(t)) return "🏠";
  if (/bill|electric|gas|water|internet|wifi|utility/.test(t)) return "💡";
  if (/uber|careem|fuel|petrol|travel|taxi|bus|ride/.test(t)) return "🚗";
  if (/movie|game|fun|outing|party/.test(t)) return "🎉";
  return "🧾";
}

// Deterministic gradient for a member avatar, based on their id.
const AVATAR_GRADIENTS = [
  "from-violet-500 to-indigo-500",
  "from-rose-500 to-pink-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-sky-500 to-blue-500",
];
export function avatarGradient(id: string): string {
  let sum = 0;
  for (let i = 0; i < id.length; i++) sum += id.charCodeAt(i);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
