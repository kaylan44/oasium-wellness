type Section = { title: string; text: string };

export function ProsePage({ title, intro, sections }: { title: string; intro: string; sections: Section[] }) {
  return (
    <div className="shell grid gap-12 py-20 md:grid-cols-[1fr_1.4fr] md:py-28">
      <div>
        <h1 className="text-title md:text-6xl">{title}</h1>
        <p className="text-mushroom-dark mt-6 max-w-sm leading-relaxed">{intro}</p>
      </div>
      <div className="border-taupe border-t">
        {sections.map((section) => (
          <section key={section.title} className="border-taupe border-b py-8">
            <h2 className="text-2xl">{section.title}</h2>
            <p className="text-cocoa mt-3 max-w-prose leading-relaxed">{section.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
