/** Stands in for portraits: the team is fictional, so no real face is used. */
export function Monogram({ name, className = "" }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("");
  return (
    <div
      aria-hidden="true"
      className={`bg-sand text-cocoa group-hover:bg-taupe/60 flex items-end p-5 font-serif text-7xl leading-none transition-colors ${className}`}
    >
      {initials}
    </div>
  );
}
