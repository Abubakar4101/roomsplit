import { avatarGradient, initials } from "@/lib/format";

export default function Avatar({
  id,
  name,
  size = "md",
}: {
  id: string;
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const dim =
    size === "lg" ? "h-11 w-11 text-base" : size === "sm" ? "h-8 w-8 text-xs" : "h-9 w-9 text-sm";
  return (
    <span
      className={`inline-flex ${dim} shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarGradient(
        id
      )} font-bold text-white shadow-sm`}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
