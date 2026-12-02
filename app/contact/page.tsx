import type { Metadata } from "next";
import { PageShell, PageTitle } from "@/components/page-shell";
import { CountrySelect } from "@/components/country-select";
import { EnquiryForm } from "@/features/enquiries/components/enquiry-form";
import { isEnquiryKind } from "@/features/enquiries/schema";

export const metadata: Metadata = {
  title: "Contact Wanana",
  description: "For artists, labels, media, brands and promoters, and anyone who wants to question a score or chart.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const { kind } = await searchParams;
  const start = isEnquiryKind(kind) ? kind : "artist";
  return (
    <PageShell width="max-w-3xl">
      <PageTitle
        title={start === "dispute" ? "Question a score or chart" : "Talk to Wanana"}
        intro={
          start === "dispute"
            ? "If a score or chart looks wrong, tell us where and why. A person checks every request and tells you what we found."
            : "Artists, managers, labels, media, brands and promoters: tell us what you need and we'll get back to you."
        }
      />
      <div className="mt-8 rounded-2xl border border-line bg-ink p-5 sm:p-8">
        <EnquiryForm defaultKind={start} countrySelect={<CountrySelect name="country" id="enquiry-country" />} />
      </div>
    </PageShell>
  );
}
