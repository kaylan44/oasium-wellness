"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";
import { primaryButton } from "@/components/ui/button-styles";
import type { ActionResult, FormAction } from "@/lib/action-result";

const Errors = createContext<Record<string, string>>({});

const inputClass =
  "border-mushroom bg-cream rounded-soft aria-invalid:border-clay-dark mt-1.5 block min-h-11 w-full border px-3 text-base md:text-sm";
type FormProps = {
  action: FormAction;
  submit: string;
  children: ReactNode;
  /** Changes with the saved data, so the fields start again from it. */
  version?: string;
  className?: string;
};

/**
 * Sends its fields to a server action and shows the answer. Every form also
 * sends a `key`, kept while the outcome is unknown, so that trying again after
 * a lost connection never records the same thing twice.
 */
export function ActionForm({ action, submit, children, version = "", className = "" }: FormProps) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const key = useRef<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [visit, setVisit] = useState(0);

  // Next.js keeps visited pages mounted but hidden: start afresh on the way out.
  useEffect(
    () => () => {
      key.current = null;
      setResult(null);
      setVisit((count) => count + 1);
    },
    [],
  );
  // Bring the first problem to the person who has to fix it.
  useEffect(() => {
    if (result && !result.ok) form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [result]);

  return (
    <form
      ref={form}
      noValidate
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        data.set("key", (key.current ??= crypto.randomUUID()));
        setResult(null);
        startTransition(async () => {
          try {
            const answer = await action(data);
            key.current = null;
            setResult(answer);
            if (answer.ok && answer.href) router.push(answer.href);
          } catch {
            setResult({ ok: false, message: "The connection was interrupted. Please try again." });
          }
        });
      }}
    >
      <Errors value={result && !result.ok ? (result.fields ?? {}) : {}}>
        <Fragment key={`${version}/${visit}`}>{children}</Fragment>
      </Errors>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : submit}
        </button>
        <p role="status" className={`text-sm ${result?.ok ? "text-cocoa" : "text-clay-dark"}`}>
          {result?.message}
        </p>
      </div>
    </form>
  );
}

function useField(name: string) {
  const id = useId();
  const error = useContext(Errors)[name];
  return {
    id,
    error,
    aria: { "aria-invalid": Boolean(error), "aria-describedby": `${id}-note` },
  };
}

function Note({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  return (
    <p
      id={`${id}-note`}
      className={`text-sm empty:hidden ${error ? "text-clay-dark" : "text-mushroom-dark"} mt-1.5`}
    >
      {error ?? hint}
    </p>
  );
}

type FieldProps = { name: string; label: string; hint?: string; wide?: boolean };

export function TextField({
  name,
  label,
  hint,
  wide,
  ...input
}: FieldProps & Omit<ComponentProps<"input">, "name" | "id" | "className">) {
  const { id, error, aria } = useField(name);
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="block text-sm">
        {label}
      </label>
      <input {...input} {...aria} id={id} name={name} className={inputClass} />
      <Note id={id} error={error} hint={hint} />
    </div>
  );
}

export function TextAreaField({
  name,
  label,
  hint,
  wide = true,
  ...input
}: FieldProps & Omit<ComponentProps<"textarea">, "name" | "id" | "className">) {
  const { id, error, aria } = useField(name);
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="block text-sm">
        {label}
      </label>
      <textarea
        rows={4}
        {...input}
        {...aria}
        id={id}
        name={name}
        className={`${inputClass} py-2.5 leading-relaxed`}
      />
      <Note id={id} error={error} hint={hint} />
    </div>
  );
}

export type Option = { value: string; label: string };

export function SelectField({
  name,
  label,
  hint,
  wide,
  options,
  ...input
}: FieldProps & { options: Option[] } & Omit<ComponentProps<"select">, "name" | "id" | "className">) {
  const { id, error, aria } = useField(name);
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className="block text-sm">
        {label}
      </label>
      <select {...input} {...aria} id={id} name={name} className={inputClass}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Note id={id} error={error} hint={hint} />
    </div>
  );
}

export function CheckboxField({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm sm:col-span-2">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="accent-espresso size-5" />
      {label}
    </label>
  );
}

/** Several checkboxes, or radio buttons, sharing one name. */
export function ChoiceGroup({
  name,
  label,
  hint,
  options,
  selected = [],
  type = "checkbox",
}: FieldProps & { options: Option[]; selected?: string[]; type?: "checkbox" | "radio" }) {
  const { id, error } = useField(name);
  return (
    <fieldset aria-describedby={`${id}-note`} className="sm:col-span-2">
      <legend className="text-sm">{label}</legend>
      <div className="mt-1 grid gap-x-6 sm:grid-cols-2 xl:grid-cols-3">
        {options.map((option) => (
          <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
            <input
              type={type}
              name={name}
              value={option.value}
              defaultChecked={selected.includes(option.value)}
              aria-invalid={error ? true : undefined}
              className="accent-espresso size-5 shrink-0"
            />
            {option.label}
          </label>
        ))}
      </div>
      <Note id={id} error={error} hint={hint} />
    </fieldset>
  );
}

/** For fields built outside this file. */
export const useFieldError = (name: string): string | undefined => useContext(Errors)[name];
