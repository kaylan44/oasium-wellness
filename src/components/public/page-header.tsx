const tones = {
  forest: "on-dark bg-forest text-cream",
  terracotta: "on-dark bg-terracotta text-cream",
  sage: "bg-sage text-espresso",
  blush: "bg-blush text-espresso",
};

type Props = { title: React.ReactNode; intro?: string; tone: keyof typeof tones; compact?: boolean };

/** Coloured band at the top of a page. */
export function PageHeader({ title, intro, tone, compact }: Props) {
  return (
    <div className={tones[tone]}>
      <div className="shell py-16 md:py-24">
        <h1 className={compact ? "text-title md:text-6xl" : "text-display max-w-[14ch]"}>{title}</h1>
        {intro && <p className="mt-6 max-w-xl text-lg leading-relaxed">{intro}</p>}
      </div>
    </div>
  );
}
