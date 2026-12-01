export const NOTIFICATION_KINDS = [
  { kind: "reply", label: "Replies to your discussions and replies" },
  { kind: "mention", label: "When someone mentions you" },
  { kind: "comment", label: "Comments on your reviews" },
  { kind: "helpful", label: "When fans find your review helpful" },
  { kind: "follower", label: "New followers" },
  { kind: "new_release", label: "New releases from artists you follow" },
  { kind: "poll_result", label: "Poll results" },
  { kind: "battle_result", label: "Versus results" },
  { kind: "badge", label: "Badges you earn" },
] as const;

export type MutableKind = (typeof NOTIFICATION_KINDS)[number]["kind"];
const MUTABLE = new Set<string>(NOTIFICATION_KINDS.map((k) => k.kind));

/** Keeps only kinds a fan may mute. Moderation notices can never be muted. */
export function cleanMuted(values: unknown[]): MutableKind[] {
  return Array.from(new Set(values.map(String).filter((v) => MUTABLE.has(v)))) as MutableKind[];
}

/** Notification links are always paths on Wanana. */
export function safeLink(link: string): string {
  return /^\/[A-Za-z0-9/_#?=&.-]*$/.test(link) && !link.startsWith("//") ? link : "/notifications";
}
