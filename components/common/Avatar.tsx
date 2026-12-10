import { cn, initials } from "@/lib/utils";

interface AvatarProps {
  name: string;
  color?: string;
  size?: number;
  /** Kept for API compatibility: people and businesses both use a round letter avatar. */
  kind?: "person" | "merchant";
  className?: string;
}

// Colours saved by earlier versions are shown with the matching kit colour.
const OLD = ["#1E88E5", "#5C6BC0", "#7E57C2", "#C2185B", "#689F38", "#00897B", "#F4511E", "#EF6C00", "#3949AB", "#00695C", "#8E24AA", "#546E7A"];
const NEW = ["#C2175B", "#5C6BC0", "#004C3F", "#00887A", "#0866C4", "#7B1FA2", "#AD1457", "#3949AB", "#00695C", "#B3261E", "#6750A4", "#0B57D0"];
const mapColor = (c: string) => {
  const i = OLD.indexOf(c.toUpperCase());
  return i === -1 ? c : NEW[i];
};

/** Round, solid-colour avatar with the first letter of the name. */
export function Avatar({ name, color = "#1E88E5", size = 48, className }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn("relative inline-flex shrink-0 select-none items-center justify-center rounded-full font-normal text-white", className)}
      style={{ width: size, height: size, backgroundColor: mapColor(color), fontSize: Math.round(size * 0.5) }}
    >
      {initials(name).slice(0, 1)}
    </span>
  );
}
