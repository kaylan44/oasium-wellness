"use server";

import { getCategories } from "@/features/catalogue/queries";
import type { ActionResult } from "@/lib/action-result";
import { fieldErrors, formValues } from "@/lib/forms";
import { allowWrite } from "@/lib/rate-limit";
import { createServerClient } from "@/lib/supabase/server";
import { retreatRequestSchema } from "./schema";

const FAILED = "The request could not be sent, and nothing was recorded. Please try again.";

/** Records a request for the admin to review. It books nothing. */
export async function requestRetreat(form: FormData): Promise<ActionResult> {
  const parsed = retreatRequestSchema.safeParse(formValues(form, ["categories"]));
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", fields: fieldErrors(parsed.error) };
  }
  const value = parsed.data;
  try {
    const db = createServerClient();
    const [allowed, categories, program] = await Promise.all([
      allowWrite("retreat", 10, 100),
      getCategories(),
      value.program ? db.from("retreat_programs").select("id").eq("slug", value.program).maybeSingle() : null,
    ]);
    if (!allowed) {
      return {
        ok: false,
        message: "There have been too many requests from here. Please try again in an hour.",
      };
    }
    if (program?.error) throw new Error(program.error.message);
    const { data, error } = await db.rpc("submit_retreat_request", {
      p_name: value.name,
      p_email: value.email,
      p_program_id: program?.data?.id ?? null,
      p_start: value.start,
      p_end: value.end,
      p_participants: value.participants,
      p_duration_days: value.duration,
      p_category_slugs: categories.map((item) => item.slug).filter((slug) => value.categories.includes(slug)),
      p_notes: value.notes,
      p_key: value.key,
    });
    if (error?.message === "DATE_IN_PAST") {
      const fields = { start: "Choose today or a later day." };
      return { ok: false, message: "Check the highlighted fields.", fields };
    }
    if (error) throw new Error(error.message);
    return { ok: true, message: "Request sent.", href: `/retreats/request/sent?reference=${data}` };
  } catch (error) {
    console.error("Retreat request failed", error);
    return { ok: false, message: FAILED };
  }
}
