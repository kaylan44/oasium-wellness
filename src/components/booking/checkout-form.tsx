"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { createBooking } from "@/features/bookings/actions";
import type { BookingFailure } from "@/features/bookings/errors";
import { guestSchema, type BookingTarget, type Guest } from "@/features/bookings/schema";

type Props = { target: BookingTarget; price: string; chooseAgainHref: string };

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
] as const;

const buttonClass =
  "rounded-soft bg-espresso text-cream hover:bg-cocoa min-h-12 px-7 text-sm transition-colors disabled:opacity-60";

export function CheckoutForm({ target, price, chooseAgainHref }: Props) {
  const router = useRouter();
  const [guest, setGuest] = useState<Guest | null>(null);
  const [failure, setFailure] = useState<BookingFailure | null>(null);
  const [pending, setPending] = useState(false);
  const key = useRef<string | null>(null);
  const paymentHeading = useRef<HTMLHeadingElement>(null);
  const form = useForm<Guest>({
    resolver: zodResolver(guestSchema),
    defaultValues: { name: "", email: "" },
  });

  useEffect(() => {
    if (guest) paymentHeading.current?.focus();
  }, [guest]);

  // Next.js keeps visited pages mounted but hidden. Start afresh on the way out,
  // so coming back never shows a finished booking or someone's details.
  const { reset } = form;
  useEffect(
    () => () => {
      key.current = null;
      setGuest(null);
      setFailure(null);
      setPending(false);
      reset();
    },
    [reset],
  );

  async function confirm() {
    if (!guest || pending) return;
    setPending(true);
    setFailure(null);
    key.current ??= crypto.randomUUID();
    try {
      const result = await createBooking({ guest, target, key: key.current });
      if (result.ok) {
        // Stays pending until the confirmation page replaces this one.
        router.replace(`/booking/${result.id}`);
        return;
      }
      setFailure(result);
    } catch {
      setFailure({
        ok: false,
        message: "The connection was interrupted. Try again: you will not be booked twice.",
        chooseAgain: false,
      });
    }
    setPending(false);
  }

  if (!guest) {
    return (
      <form noValidate onSubmit={form.handleSubmit((values) => setGuest(values))}>
        <p className="text-mushroom-dark text-sm">Step 1 of 2</p>
        <h2 className="mt-1 text-4xl">Your details</h2>
        <p className="text-mushroom-dark mt-3 max-w-md leading-relaxed">
          This is a demo, so please use a fictional name and email. No message will be sent.
        </p>
        <div className="mt-8 max-w-md space-y-6">
          {fields.map((field) => {
            const error = form.formState.errors[field.name]?.message;
            return (
              <div key={field.name}>
                <label htmlFor={field.name} className="block text-sm">
                  {field.label}
                </label>
                <input
                  id={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${field.name}-error` : undefined}
                  className="border-mushroom bg-cream rounded-soft aria-invalid:border-clay-dark mt-2 block min-h-12 w-full border px-4"
                  {...form.register(field.name)}
                />
                {error && (
                  <p id={`${field.name}-error`} className="text-clay-dark mt-2 text-sm">
                    {error}
                  </p>
                )}
              </div>
            );
          })}
          <button type="submit" className={`${buttonClass} w-full sm:w-auto`}>
            Continue to payment
          </button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <p className="text-mushroom-dark text-sm">Step 2 of 2</p>
      <h2 ref={paymentHeading} tabIndex={-1} className="mt-1 text-4xl outline-none">
        Simulated payment
      </h2>
      <p className="text-cocoa mt-3 max-w-md leading-relaxed">
        No real payment is taken and no card details are needed. Confirming records a simulated payment of{" "}
        {price}.
      </p>
      <dl className="border-taupe mt-8 max-w-md border-t">
        {fields.map((field) => (
          <div key={field.name} className="border-taupe flex justify-between gap-6 border-b py-4">
            <dt className="text-mushroom-dark">{field.label}</dt>
            <dd className="min-w-0 break-words">{guest[field.name]}</dd>
          </div>
        ))}
      </dl>
      <div role="alert">
        {failure && (
          <div className="border-clay-dark bg-cream mt-6 max-w-md border-l-2 p-4">
            <p className="text-pretty">{failure.message}</p>
          </div>
        )}
      </div>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {failure?.chooseAgain ? (
          <Link href={chooseAgainHref} className={`${buttonClass} flex items-center justify-center`}>
            See other times
          </Link>
        ) : (
          <button type="button" onClick={confirm} disabled={pending} className={buttonClass}>
            {pending ? "Confirming…" : "Confirm booking"}
          </button>
        )}
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            // Edited details are a new request, not a retry of this one.
            key.current = null;
            setFailure(null);
            setGuest(null);
          }}
          className="rounded-soft border-mushroom hover:bg-sand min-h-12 border px-7 text-sm transition-colors disabled:opacity-60"
        >
          Edit details
        </button>
      </div>
    </div>
  );
}
