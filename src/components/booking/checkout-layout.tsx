export function CheckoutLayout({
  summary,
  children,
}: {
  summary: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="shell py-14 md:py-20">
      <h1 className="text-title">Complete your booking</h1>
      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_22rem] lg:gap-20">
        <div className="order-last md:order-first">{children}</div>
        {summary}
      </div>
    </div>
  );
}

export function Unavailable({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action: React.ReactNode;
}) {
  return (
    <div className="shell py-28">
      <h1 className="text-title">{title}</h1>
      <p className="text-mushroom-dark mt-5 mb-8 max-w-md leading-relaxed">{text}</p>
      {action}
    </div>
  );
}

export function PageLoading({ label }: { label: string }) {
  return (
    <div role="status" className="shell text-mushroom-dark min-h-[60vh] py-28">
      {label}
    </div>
  );
}
