import { PageHeader } from "./page-header";

type Section = { title: string; text: string };

export function ProsePage({ title, intro, sections }: { title: string; intro: string; sections: Section[] }) {
  return (
    <>
      <PageHeader tone="sage" title={title} intro={intro} compact />
      <div className="shell py-8 md:py-16">
        {sections.map((section) => (
          <section key={section.title} className="border-taupe max-w-3xl border-b py-8 last:border-b-0">
            <h2 className="text-2xl">{section.title}</h2>
            <p className="text-cocoa mt-3 max-w-prose leading-relaxed">{section.text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
