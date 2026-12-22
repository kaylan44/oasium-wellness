/** What a form action answers. `fields` maps input names to what is wrong with them. */
export type ActionResult =
  | { ok: true; message: string; href?: string }
  | { ok: false; message: string; fields?: Record<string, string> };

export type FormAction = (form: FormData) => Promise<ActionResult>;
