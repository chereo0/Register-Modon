/** Initials avatar; colour is picked deterministically from the name using brand-tinted styles. */
export function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const words = name.trim().split(/\s+/);
  const initials = (words[0]?.[0] ?? "") + (words[1]?.[0] ?? "");
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 4;
  return (
    <span className={`avatar avatar--${hash} avatar--${size}`} aria-hidden="true">
      {initials}
    </span>
  );
}
