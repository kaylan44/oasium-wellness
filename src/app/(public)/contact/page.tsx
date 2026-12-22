import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: "Address, opening hours and contact details of Oasium Wellness, a fictional studio in Bali.",
};

const details = [
  { label: "Address", lines: ["Jalan Sungai Tenang 8", "Ubud, Bali, Indonesia"] },
  { label: "Opening hours", lines: ["Monday to Saturday, 7:00 to 20:00", "Sunday, 8:00 to 18:00"] },
  { label: "Email", lines: ["hello@oasium.example"] },
];

export default function ContactPage() {
  return (
    <section className="shell grid gap-14 py-20 md:grid-cols-2 md:py-28">
      <div>
        <h1 className="text-display">
          <span className="whitespace-nowrap">Come and</span>{" "}
          <span className="whitespace-nowrap">see us</span>
        </h1>
        <p className="text-mushroom-dark mt-8 max-w-md leading-relaxed">
          Oasium is a fictional studio, so these details are placeholders. All times are Bali time (UTC+8).
        </p>
      </div>
      <dl className="border-taupe border-t">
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
  );
}
