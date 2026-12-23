"use client";

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell py-28">
      <h1 className="text-title">This page could not be loaded</h1>
      <p className="text-mushroom-dark mt-5">
        The studio data is unavailable right now. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-soft bg-terracotta text-cream hover:bg-terracotta-dark mt-8 min-h-12 px-7 text-sm transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
