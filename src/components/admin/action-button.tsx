"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { secondaryButton } from "@/components/ui/button-styles";
import type { ActionResult, FormAction } from "@/lib/action-result";

type Props = {
  action: FormAction;
  values: Record<string, string>;
  children: React.ReactNode;
  /** Read out instead of the button text, when that is only a symbol or repeated. */
  label?: string;
  /** Asks this question first. For what cannot be undone. */
  confirm?: string;
  disabled?: boolean;
  className?: string;
};

/** One-click change, with an optional confirmation in place. */
export function ActionButton({ action, values, children, label, confirm, disabled, className }: Props) {
  const [pending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const keep = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (asking) keep.current?.focus();
  }, [asking]);
  // Visited pages stay mounted but hidden: never come back to an open question.
  useEffect(
    () => () => {
      setAsking(false);
      setResult(null);
    },
    [],
  );

  function run() {
    if (pending) return;
    const form = new FormData();
    for (const [name, value] of Object.entries(values)) form.set(name, value);
    startTransition(async () => {
      try {
        setResult(await action(form));
      } catch {
        setResult({ ok: false, message: "The connection was interrupted. Please try again." });
      }
      setAsking(false);
    });
  }

  if (asking) {
    return (
      <div
        role="group"
        aria-label={confirm}
        className="border-clay-dark bg-cream max-w-md border-l-2 p-4 text-sm"
      >
        <p>{confirm}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={run}
            disabled={pending}
            className="rounded-soft bg-clay-dark text-cream hover:bg-cocoa min-h-11 px-4 transition-colors disabled:opacity-60"
          >
            {pending ? "Saving…" : children}
          </button>
          <button
            ref={keep}
            type="button"
            onClick={() => setAsking(false)}
            disabled={pending}
            className={secondaryButton}
          >
            Keep it
          </button>
        </div>
      </div>
    );
  }
  return (
    <div>
      <button
        type="button"
        aria-label={label}
        disabled={disabled || pending}
        onClick={() => (confirm ? setAsking(true) : run())}
        className={className ?? secondaryButton}
      >
        {children}
      </button>
      <p role="status" className="text-clay-dark mt-2 max-w-xs text-sm empty:hidden">
        {result && (result.ok ? <span className="sr-only">{result.message}</span> : result.message)}
      </p>
    </div>
  );
}
