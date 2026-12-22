"use client";

import { primaryButton } from "@/components/ui/button-styles";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="max-w-xl">
      <h1 className="text-4xl">The studio data is not available</h1>
      <p className="text-mushroom-dark mt-4 leading-relaxed">
        Please try again in a moment. If you are installing the project, check the Supabase keys as described
        in the README, then restart the server.
      </p>
      <button type="button" onClick={reset} className={`${primaryButton} mt-6`}>
        Try again
      </button>
    </div>
  );
}
