/**
 * Tracks whether the current navigation is "back" (popstate) or "forward"
 * so page transitions can slide in from the correct side like native Android.
 */
let direction: "forward" | "back" = "forward";

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    direction = "back";
  });
}

export function consumeNavDirection(): "forward" | "back" {
  const d = direction;
  direction = "forward";
  return d;
}
