import { describe, expect, it } from "vitest";
import { gateFor } from "@/lib/launch-gate";
import { confidence, SETTLED_AT, STRONG_AT } from "@/features/pulse/charts";
import { enquirySchema, isEnquiryKind } from "@/features/enquiries/schema";

describe("confidence labels", () => {
  it("matches the database thresholds", () => {
    expect(SETTLED_AT).toBe(10);
    expect(STRONG_AT).toBe(30);
    expect(confidence(0)).toBe("low");
    expect(confidence(9)).toBe("low");
    expect(confidence(10)).toBe("fair");
    expect(confidence(29)).toBe("fair");
    expect(confidence(30)).toBe("strong");
  });
});

describe("public pages before launch", () => {
  it("opens the method and contact pages", () => {
    expect(gateFor("/method")).toBe("allow");
    expect(gateFor("/contact")).toBe("allow");
  });
  it("keeps artist dashboards and admin pages closed", () => {
    for (const p of ["/artist/x/dashboard", "/artist/x/claim", "/admin/claims", "/admin/enquiries"]) expect(gateFor(p)).toBe("admin_only");
  });
});

describe("enquiries", () => {
  const ok = { kind: "label", name: "Ada", email: "ada@label.com", organisation: "", country: "", link: "", message: "We'd like the data." };
  it("accepts a normal message", () => {
    expect(enquirySchema.safeParse(ok).success).toBe(true);
  });
  it("rejects a bad email, an empty message and an unknown kind", () => {
    expect(enquirySchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...ok, message: " " }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...ok, kind: "investor" }).success).toBe(false);
    expect(isEnquiryKind("dispute")).toBe(true);
    expect(isEnquiryKind("nigeria")).toBe(false);
  });
});
