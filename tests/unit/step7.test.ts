import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanMuted, safeLink, NOTIFICATION_KINDS } from "@/features/notifications/kinds";
import { gateFor } from "@/lib/launch-gate";

vi.mock("next/headers", () => ({ headers: async () => new Map([["x-forwarded-for", "1.2.3.4"]]) }));

describe("notification preferences", () => {
  it("keeps only kinds a fan may mute", () => {
    expect(cleanMuted(["reply", "moderation", "nonsense", "reply", "badge"])).toEqual(["reply", "badge"]);
  });
  it("never lets moderation notices be muted", () => {
    expect(NOTIFICATION_KINDS.map((k) => k.kind)).not.toContain("moderation");
  });
});

describe("notification links", () => {
  it("allows Wanana paths", () => {
    expect(safeLink("/community/abc")).toBe("/community/abc");
    expect(safeLink("/u/fan_1")).toBe("/u/fan_1");
  });
  it("refuses anything that could leave Wanana", () => {
    expect(safeLink("https://evil.example")).toBe("/notifications");
    expect(safeLink("//evil.example")).toBe("/notifications");
    expect(safeLink("/x<script>")).toBe("/notifications");
  });
});

describe("launch gate", () => {
  it("shows the community rules to everyone before launch", () => {
    expect(gateFor("/rules")).toBe("allow");
  });
  it("lets the team see notifications, keeps admin pages closed", () => {
    expect(gateFor("/notifications")).toBe("allow");
    expect(gateFor("/admin/moderation")).toBe("admin_only");
  });
});

describe("human check", () => {
  const env = { ...process.env };
  afterEach(() => {
    process.env = { ...env };
    vi.restoreAllMocks();
  });

  it("passes when Turnstile keys aren't set (local development)", async () => {
    delete process.env.TURNSTILE_SECRET_KEY;
    const { passedHumanCheck } = await import("@/server/security/turnstile");
    expect(await passedHumanCheck(new FormData())).toBe(true);
  });

  it("fails without a token when keys are set", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    const { passedHumanCheck } = await import("@/server/security/turnstile");
    expect(await passedHumanCheck(new FormData())).toBe(false);
  });

  it("follows Cloudflare's answer", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    const { passedHumanCheck } = await import("@/server/security/turnstile");
    const form = new FormData();
    form.set("cf-turnstile-response", "token");
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify({ success: false, "error-codes": ["invalid-input-response"] })));
    expect(await passedHumanCheck(form)).toBe(false);
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(JSON.stringify({ success: true })));
    expect(await passedHumanCheck(form)).toBe(true);
  });

  it("lets people through if Cloudflare is down, rather than locking everyone out", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY = "site";
    const { passedHumanCheck } = await import("@/server/security/turnstile");
    const form = new FormData();
    form.set("cf-turnstile-response", "token");
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("network"));
    expect(await passedHumanCheck(form)).toBe(true);
  });
});
