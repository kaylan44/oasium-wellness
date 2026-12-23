import { PageHeader } from "@/components/public/page-header";
import type { Metadata } from "next";
import { getStudio } from "@/features/catalogue/queries";
import { formatOpeningHours } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Address, opening hours and contact details of Oasium Wellness, a wellness studio in Singapore.",
};

export default async function ContactPage() {
  const studio = await getStudio();
  const details = [
    { label: "Address", lines: [studio.address] },
    { label: "Opening hours", lines: formatOpeningHours(studio.hours) },
    { label: "Email", lines: [studio.email] },
    { label: "Phone", lines: [studio.phone] },
  ];
  return (
    <>
      <PageHeader
        tone="forest"
        title={
          <>
            <span className="whitespace-nowrap">Come and</span>{" "}
            <span className="whitespace-nowrap">see us</span>
          </>
        }
        intro="Come a little early, stay a little longer. All times are Singapore time (UTC+8)."
      />
      <section className="shell py-12 md:py-20">
        <dl className="border-taupe max-w-3xl border-t">
          {details.map((item) => (
            <div key={item.label} className="border-taupe border-b py-7">
              <dt className="text-mushroom-dark text-sm">{item.label}</dt>
              <dd className="mt-2 font-serif text-2xl">
                {item.lines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
