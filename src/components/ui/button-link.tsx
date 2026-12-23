import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  primary: "bg-terracotta text-cream hover:bg-terracotta-dark",
  forest: "bg-forest text-cream hover:bg-espresso",
  light: "bg-cream text-espresso hover:bg-sand",
  outline: "border border-current hover:bg-taupe/25",
};

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof variants };

export function ButtonLink({ variant = "primary", className = "", ...props }: Props) {
  return (
    <Link
      className={`rounded-soft inline-flex min-h-12 items-center justify-center px-7 text-sm transition-colors ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
