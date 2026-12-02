import { z } from "zod";

export const ENQUIRY_KINDS = [
  ["artist", "I'm an artist"],
  ["manager", "I manage an artist"],
  ["label", "Label or distributor"],
  ["media", "Media, radio or awards"],
  ["brand", "Brand or agency"],
  ["promoter", "Promoter or events"],
  ["dispute", "I want to dispute a score or chart"],
  ["other", "Something else"],
] as const;

export type EnquiryKind = (typeof ENQUIRY_KINDS)[number][0];
const KINDS = ENQUIRY_KINDS.map(([k]) => k) as [EnquiryKind, ...EnquiryKind[]];

export function isEnquiryKind(v: unknown): v is EnquiryKind {
  return typeof v === "string" && (KINDS as string[]).includes(v);
}

export const enquirySchema = z.object({
  kind: z.enum(KINDS, { message: "Tell us who you are." }),
  name: z.string().trim().min(1, "Add your name.").max(120, "Keep your name under 120 characters."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(254),
  organisation: z.string().trim().max(160, "Keep this under 160 characters.").optional().transform((v) => v || null),
  country: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^([A-Z]{2})?$/)
    .optional()
    .transform((v) => v || null),
  link: z
    .string()
    .trim()
    .max(300, "Keep the link under 300 characters.")
    .optional()
    .transform((v) => v || null),
  message: z.string().trim().min(10, "Tell us a little more, at least 10 characters.").max(2000, "Keep your message under 2,000 characters."),
});
