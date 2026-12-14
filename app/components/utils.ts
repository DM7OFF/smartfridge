export function cn(...classes: (string | boolean | undefined)[]) {
  return classes
    .filter(Boolean)
    .filter((c) => typeof c !== "string" || c.trim() !== "")
    .join(" ")
}
